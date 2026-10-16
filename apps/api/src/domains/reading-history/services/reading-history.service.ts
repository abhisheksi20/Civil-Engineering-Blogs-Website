import { AppError } from "../../../shared/errors/app-error.js";
import { prisma } from "../../../infrastructure/postgres/prisma.js";

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;

function encodeCursor(lastViewedAt: Date, articleId: string) {
  return `${lastViewedAt.toISOString()}|${articleId}`;
}

function decodeCursor(cursor: string): { lastViewedAt: Date; articleId: string } | null {
  const sep = cursor.lastIndexOf("|");
  if (sep <= 0) return null;
  const iso = cursor.slice(0, sep);
  const articleId = cursor.slice(sep + 1);
  const lastViewedAt = new Date(iso);
  if (!articleId || Number.isNaN(lastViewedAt.getTime())) return null;
  return { lastViewedAt, articleId };
}

export async function recordArticleRead(userId: string, articleId: string) {
  await prisma.articleReadHistory.upsert({
    where: {
      userId_articleId: { userId, articleId },
    },
    create: { userId, articleId, lastViewedAt: new Date(), viewCount: 1 },
    update: {
      lastViewedAt: new Date(),
      viewCount: { increment: 1 },
    },
  });
}

export async function saveReadingProgress(userId: string, articleId: string, progress: number) {
  const article = await prisma.article.findUnique({
    where: { id: articleId },
    select: { status: true },
  });
  if (!article || article.status !== "published") {
    throw new AppError(404, "Article not found", "ARTICLE_NOT_FOUND");
  }
  const clamped = Math.min(1, Math.max(0, progress));
  await prisma.articleReadHistory.upsert({
    where: { userId_articleId: { userId, articleId } },
    create: { userId, articleId, progress: clamped, viewCount: 1 },
    update: { progress: clamped },
  });
  return { progress: clamped };
}

export async function listReadingHistory(
  userId: string,
  options: { limit?: number; cursor?: string } = {},
) {
  const limit = Math.min(Math.max(options.limit ?? DEFAULT_LIMIT, 1), MAX_LIMIT);
  const decoded = options.cursor ? decodeCursor(options.cursor) : null;
  if (options.cursor && !decoded) {
    throw new AppError(400, "Invalid cursor", "INVALID_CURSOR");
  }

  const rows = await prisma.articleReadHistory.findMany({
    where: {
      userId,
      article: { status: "published" },
      ...(decoded
        ? {
            OR: [
              { lastViewedAt: { lt: decoded.lastViewedAt } },
              {
                lastViewedAt: decoded.lastViewedAt,
                articleId: { lt: decoded.articleId },
              },
            ],
          }
        : {}),
    },
    orderBy: [{ lastViewedAt: "desc" }, { articleId: "desc" }],
    take: limit + 1,
    include: {
      article: {
        select: {
          id: true,
          title: true,
          subtitle: true,
          slug: true,
          domains: true,
          contentType: true,
          coverImage: true,
          publishedAt: true,
          authorId: true,
        },
      },
    },
  });

  const page = rows.slice(0, limit);
  const hasMore = rows.length > limit;
  const last = page[page.length - 1];

  const authorIds = [...new Set(page.map((r) => r.article.authorId))];
  const authors = await prisma.user.findMany({
    where: { id: { in: authorIds } },
    select: { id: true, displayName: true, slug: true },
  });
  const authorMap = new Map(authors.map((a) => [a.id, a]));

  return {
    items: page.map((row) => {
      const author = authorMap.get(row.article.authorId);
      return {
        id: row.article.id,
        title: row.article.title,
        subtitle: row.article.subtitle,
        slug: row.article.slug,
        domains: row.article.domains,
        contentType: row.article.contentType,
        coverImage: row.article.coverImage ?? null,
        publishedAt: row.article.publishedAt,
        lastViewedAt: row.lastViewedAt,
        viewCount: row.viewCount,
        progress: row.progress,
        author: author
          ? { displayName: author.displayName, slug: author.slug }
          : undefined,
      };
    }),
    meta: {
      limit,
      nextCursor:
        hasMore && last ? encodeCursor(last.lastViewedAt, last.articleId) : null,
    },
  };
}
