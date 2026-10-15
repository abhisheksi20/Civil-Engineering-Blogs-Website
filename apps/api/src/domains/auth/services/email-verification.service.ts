import { AppError } from "../../../shared/errors/app-error.js";
import { env } from "../../../config/env.js";
import { prisma } from "../../../infrastructure/postgres/prisma.js";
import { emailCodesMatch, generateEmailCode, hashEmailCode } from "../email-code.js";
import { sendVerificationEmail } from "../email-delivery.js";

const CODE_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const SEND_WINDOW_MS = 15 * 60 * 1000;
const MAX_SENDS_PER_WINDOW = 3;
const MAX_ATTEMPTS = 5;

function hashFor(email: string, code: string): string {
  return hashEmailCode(env.emailOtpSecret, email, code);
}

export async function requestEmailVerification(emailInput: string) {
  const email = emailInput.toLowerCase();
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new AppError(409, "Email already registered", "EMAIL_TAKEN");
  }

  const now = new Date();
  const current = await prisma.emailVerificationChallenge.findUnique({ where: { email } });
  const inWindow =
    current !== null && now.getTime() - current.windowStartedAt.getTime() < SEND_WINDOW_MS;

  if (current && inWindow) {
    if (now.getTime() - current.sentAt.getTime() < RESEND_COOLDOWN_MS) {
      throw new AppError(
        429,
        "Wait a minute before requesting another code.",
        "CODE_RECENTLY_SENT",
      );
    }
    if (current.sendCount >= MAX_SENDS_PER_WINDOW) {
      throw new AppError(429, "Too many codes sent. Try again later.", "TOO_MANY_CODES");
    }
  }

  const code = generateEmailCode();
  const expiresAt = new Date(now.getTime() + CODE_TTL_MS);
  const sendCount = inWindow && current ? current.sendCount + 1 : 1;
  const windowStartedAt = inWindow && current ? current.windowStartedAt : now;

  await prisma.emailVerificationChallenge.upsert({
    where: { email },
    create: {
      email,
      codeHash: hashFor(email, code),
      expiresAt,
      attempts: 0,
      sentAt: now,
      sendCount,
      windowStartedAt,
    },
    update: {
      codeHash: hashFor(email, code),
      expiresAt,
      attempts: 0,
      sentAt: now,
      sendCount,
      windowStartedAt,
    },
  });

  try {
    await sendVerificationEmail(email, code);
  } catch (error) {
    await prisma.emailVerificationChallenge.deleteMany({ where: { email } });
    throw error;
  }

  return {
    expiresAt: expiresAt.toISOString(),
    resendAvailableAt: new Date(now.getTime() + RESEND_COOLDOWN_MS).toISOString(),
  };
}

export async function assertEmailVerificationCode(email: string, code: string): Promise<void> {
  const challenge = await prisma.emailVerificationChallenge.findUnique({ where: { email } });
  if (!challenge) {
    throw new AppError(400, "That code is incorrect. Request a new one.", "INVALID_CODE");
  }
  if (challenge.expiresAt.getTime() <= Date.now() || challenge.attempts >= MAX_ATTEMPTS) {
    await prisma.emailVerificationChallenge.delete({ where: { id: challenge.id } });
    throw new AppError(
      400,
      challenge.expiresAt.getTime() <= Date.now()
        ? "That code has expired. Request a new one."
        : "Too many attempts. Request a new code.",
      challenge.expiresAt.getTime() <= Date.now() ? "CODE_EXPIRED" : "TOO_MANY_ATTEMPTS",
    );
  }
  if (!emailCodesMatch(env.emailOtpSecret, email, code, challenge.codeHash)) {
    const attempts = challenge.attempts + 1;
    if (attempts >= MAX_ATTEMPTS) {
      await prisma.emailVerificationChallenge.delete({ where: { id: challenge.id } });
      throw new AppError(400, "Too many attempts. Request a new code.", "TOO_MANY_ATTEMPTS");
    }
    await prisma.emailVerificationChallenge.update({
      where: { id: challenge.id },
      data: { attempts },
    });
    throw new AppError(400, "That code is incorrect.", "INVALID_CODE");
  }
}

export function emailCodeHash(email: string, code: string): string {
  return hashFor(email, code);
}
