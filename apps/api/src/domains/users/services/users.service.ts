import type { UpdateProfileInput } from "@civblogs/shared";
import { Prisma } from "../../../infrastructure/postgres/db-types.js";
import { AppError } from "../../../shared/errors/app-error.js";
import { sanitizeUser } from "../../auth/services/auth.service.js";
import { prisma } from "../../../infrastructure/postgres/prisma.js";

export async function getUserBySlug(slug: string) {
  const user = await prisma.user.findFirst({
    where: { slug: slug.toLowerCase(), isSuspended: false },
  });
  if (!user) throw new AppError(404, "User not found", "USER_NOT_FOUND");
  const { email: _email, ...publicUser } = sanitizeUser(user);
  return publicUser;
}

export async function getUserById(id: string) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user || user.isSuspended) {
    throw new AppError(404, "User not found", "USER_NOT_FOUND");
  }
  return sanitizeUser(user);
}

export async function updateProfile(userId: string, input: UpdateProfileInput) {
  const data: Prisma.UserUpdateInput = {};
  if (input.displayName !== undefined) data.displayName = input.displayName;
  if (input.bio !== undefined) data.bio = input.bio;
  if (input.headline !== undefined) data.headline = input.headline;
  if (input.social) {
    if (input.social.linkedin !== undefined) data.linkedinUrl = input.social.linkedin;
    if (input.social.facebook !== undefined) data.facebookUrl = input.social.facebook;
    if (input.social.x !== undefined) data.xUrl = input.social.x;
    if (input.social.instagram !== undefined) data.instagramUrl = input.social.instagram;
    if (input.social.youtube !== undefined) data.youtubeUrl = input.social.youtube;
  }
  if (input.avatar !== undefined) {
    data.avatar = input.avatar === null ? Prisma.JsonNull : input.avatar;
  }

  try {
    const user = await prisma.user.update({ where: { id: userId }, data });
    return sanitizeUser(user);
  } catch {
    throw new AppError(404, "User not found", "USER_NOT_FOUND");
  }
}

export async function suspendUser(userId: string, suspended: boolean) {
  try {
    const user = await prisma.user.update({
      where: { id: userId },
      data: { isSuspended: suspended },
    });
    return sanitizeUser(user);
  } catch {
    throw new AppError(404, "User not found", "USER_NOT_FOUND");
  }
}
