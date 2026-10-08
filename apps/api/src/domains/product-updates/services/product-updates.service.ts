import type {
  CreateProductUpdateInput,
  UpdateProductUpdateInput,
} from "@civblogs/shared";
import { AppError } from "../../../shared/errors/app-error.js";
import { prisma } from "../../../infrastructure/postgres/prisma.js";

const listLimit = 30;

function serializeUpdate(row: {
  id: string;
  title: string;
  summary: string;
  body: string;
  releasedAt: Date;
  sortOrder: number;
}) {
  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    body: row.body,
    releasedAt: row.releasedAt,
    sortOrder: row.sortOrder,
  };
}

function isUnread(releasedAt: Date, seenAt: Date | null | undefined) {
  if (!seenAt) return true;
  return releasedAt.getTime() > seenAt.getTime();
}

export async function listProductUpdates(viewerId?: string) {
  const rows = await prisma.productUpdate.findMany({
    where: { isPublished: true },
    orderBy: [{ releasedAt: "desc" }, { sortOrder: "desc" }],
    take: listLimit,
  });

  let seenAt: Date | null = null;
  if (viewerId) {
    const user = await prisma.user.findUnique({
      where: { id: viewerId },
      select: { productUpdatesSeenAt: true },
    });
    seenAt = user?.productUpdatesSeenAt ?? null;
  }

  const updates = rows.map((row) => {
    const unread = viewerId ? isUnread(row.releasedAt, seenAt) : false;
    return { ...serializeUpdate(row), unread };
  });

  const unreadCount = viewerId ? updates.filter((u) => u.unread).length : 0;

  return { updates, unreadCount };
}

export async function acknowledgeProductUpdates(userId: string) {
  const now = new Date();
  await prisma.user.update({
    where: { id: userId },
    data: { productUpdatesSeenAt: now },
  });
  return { acknowledgedAt: now };
}

export async function createProductUpdate(input: CreateProductUpdateInput) {
  const row = await prisma.productUpdate.create({
    data: {
      title: input.title,
      summary: input.summary,
      body: input.body ?? "",
      releasedAt: input.releasedAt ?? new Date(),
      isPublished: input.isPublished,
      sortOrder: input.sortOrder,
    },
  });
  return serializeUpdate(row);
}

export async function updateProductUpdate(id: string, input: UpdateProductUpdateInput) {
  const data: Record<string, unknown> = {};
  if (input.title !== undefined) data.title = input.title;
  if (input.summary !== undefined) data.summary = input.summary;
  if (input.body !== undefined) data.body = input.body;
  if (input.releasedAt !== undefined) data.releasedAt = input.releasedAt;
  if (input.isPublished !== undefined) data.isPublished = input.isPublished;
  if (input.sortOrder !== undefined) data.sortOrder = input.sortOrder;

  try {
    const row = await prisma.productUpdate.update({
      where: { id },
      data,
    });
    return serializeUpdate(row);
  } catch {
    throw new AppError(404, "Product update not found", "PRODUCT_UPDATE_NOT_FOUND");
  }
}
