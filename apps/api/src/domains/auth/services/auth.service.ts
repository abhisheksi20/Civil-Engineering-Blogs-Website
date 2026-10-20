import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import type { LoginInput, RegisterInput } from "@civblogs/shared";
import { AppError } from "../../../shared/errors/app-error.js";
import { env } from "../../../config/env.js";
import { Prisma, type User } from "../../../infrastructure/postgres/db-types.js";
import { prisma } from "../../../infrastructure/postgres/prisma.js";
import {
  assertEmailVerificationCode,
  emailCodeHash,
} from "./email-verification.service.js";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 48);
}

async function uniqueSlug(displayName: string): Promise<string> {
  const base = slugify(displayName) || "user";
  let candidate = base;
  let i = 0;
  while (await prisma.user.findUnique({ where: { slug: candidate } })) {
    i += 1;
    candidate = `${base}-${i}`;
  }
  return candidate;
}

export async function registerUser(input: RegisterInput) {
  const email = input.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError(409, "Email already registered", "EMAIL_TAKEN");
  }

  await assertEmailVerificationCode(email, input.code);

  const passwordHash = await bcrypt.hash(input.password, 12);
  const slug = await uniqueSlug(input.displayName);
  const codeHash = emailCodeHash(email, input.code);

  try {
    const user = await prisma.$transaction(async (tx) => {
      const consumed = await tx.emailVerificationChallenge.deleteMany({
        where: {
          email,
          codeHash,
          expiresAt: { gt: new Date() },
        },
      });
      if (consumed.count !== 1) {
        throw new AppError(400, "That code is incorrect or has expired.", "INVALID_CODE");
      }
      return tx.user.create({
        data: {
          email,
          passwordHash,
          displayName: input.displayName,
          slug,
        },
      });
    });
    return sanitizeUser(user);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new AppError(409, "Email already registered", "EMAIL_TAKEN");
    }
    throw error;
  }
}

export async function authenticateUser(input: LoginInput) {
  const user = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase() },
  });
  if (!user) {
    throw new AppError(401, "Invalid email or password", "INVALID_CREDENTIALS");
  }
  if (user.isSuspended) {
    throw new AppError(403, "Account is suspended", "ACCOUNT_SUSPENDED");
  }

  const ok = await bcrypt.compare(input.password, user.passwordHash);
  if (!ok) {
    throw new AppError(401, "Invalid email or password", "INVALID_CREDENTIALS");
  }

  return sanitizeUser(user);
}

export async function createSession(userId: string) {
  const sessionId = nanoid(48);
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + env.SESSION_TTL_DAYS);

  await prisma.session.create({ data: { sessionId, userId, expiresAt } });
  return { sessionId, expiresAt };
}

export async function destroySession(sessionId: string) {
  await prisma.session.deleteMany({ where: { sessionId } });
}

export async function getUserBySessionId(sessionId: string) {
  const session = await prisma.session.findUnique({ where: { sessionId } });
  if (!session || session.expiresAt.getTime() < Date.now()) {
    if (session) await prisma.session.delete({ where: { id: session.id } });
    return null;
  }

  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!user || user.isSuspended) return null;
  return sanitizeUser(user);
}

export async function deleteAccount(userId: string, email: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new AppError(404, "Account not found", "NOT_FOUND");
  if (user.email.toLowerCase() !== email.trim().toLowerCase()) {
    throw new AppError(400, "That email does not match this account.", "EMAIL_MISMATCH");
  }

  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`
      WITH RECURSIVE doomed AS (
        SELECT id, article_id, parent_id FROM comments WHERE author_id = ${userId}
        UNION
        SELECT c.id, c.article_id, c.parent_id
        FROM comments c
        INNER JOIN doomed d ON c.parent_id = d.id
      )
      UPDATE articles AS a
      SET comment_count = GREATEST(0, a.comment_count - doomed_counts.n)
      FROM (
        SELECT article_id, COUNT(*)::int AS n
        FROM doomed
        GROUP BY article_id
      ) AS doomed_counts
      WHERE a.id = doomed_counts.article_id
        AND a.author_id <> ${userId}
    `;
    await tx.$executeRaw`
      WITH RECURSIVE doomed AS (
        SELECT id, parent_id FROM comments WHERE author_id = ${userId}
        UNION
        SELECT c.id, c.parent_id
        FROM comments c
        INNER JOIN doomed d ON c.parent_id = d.id
      )
      UPDATE comments AS parent
      SET reply_count = GREATEST(0, parent.reply_count - counts.n)
      FROM (
        SELECT parent_id, COUNT(*)::int AS n
        FROM doomed
        WHERE parent_id IS NOT NULL
        GROUP BY parent_id
      ) AS counts
      WHERE parent.id = counts.parent_id
        AND NOT EXISTS (SELECT 1 FROM doomed WHERE doomed.id = parent.id)
    `;
    await tx.$executeRaw`
      UPDATE articles AS a
      SET like_count = GREATEST(0, a.like_count - like_counts.n)
      FROM (
        SELECT article_id, COUNT(*)::int AS n
        FROM likes
        WHERE user_id = ${userId}
        GROUP BY article_id
      ) AS like_counts
      WHERE a.id = like_counts.article_id
        AND a.author_id <> ${userId}
    `;
    await tx.emailVerificationChallenge.deleteMany({ where: { email: user.email } });
    await tx.user.delete({ where: { id: userId } });
  });
}

export function sanitizeUser(user: User) {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    slug: user.slug,
    bio: user.bio,
    headline: user.headline,
    social: {
      linkedin: user.linkedinUrl,
      facebook: user.facebookUrl,
      x: user.xUrl,
      instagram: user.instagramUrl,
      youtube: user.youtubeUrl,
    },
    avatar: user.avatar ?? null,
    role: user.role,
    createdAt: user.createdAt,
  };
}
