import { COMMENT_MAX_DEPTH } from "@civblogs/shared";
import { Prisma } from "../../../infrastructure/postgres/db-types.js";
import { AppError } from "../../../shared/errors/app-error.js";
import { getArticleById } from "../../articles/services/articles.service.js";
import { prisma } from "../../../infrastructure/postgres/prisma.js";

type CommentAuthor = {
  id: string;
  displayName: string;
  slug: string;
  avatar: unknown;
};

function mapCommentRow(
  c: {
    id: string;
    articleId: string;
    parentId: string | null;
    rootId: string | null;
    depth: number;
    replyCount: number;
    body: string;
    createdAt: Date;
  },
  author: CommentAuthor | undefined,
) {
  return {
    id: c.id,
    articleId: c.articleId,
    parentId: c.parentId,
    rootId: c.rootId,
    depth: c.depth,
    replyCount: c.replyCount,
    body: c.body,
    createdAt: c.createdAt,
    author: author
      ? {
          id: author.id,
          displayName: author.displayName,
          slug: author.slug,
          avatar: author.avatar ?? null,
        }
      : undefined,
  };
}

async function requirePublishedArticle(articleId: string) {
  const article = await getArticleById(articleId);
  if (article.status !== "published") {
    throw new AppError(404, "Article not found", "ARTICLE_NOT_FOUND");
  }
  return article;
}

async function fetchLikeCount(articleId: string) {
  const row = await prisma.article.findUnique({
    where: { id: articleId },
    select: { likeCount: true },
  });
  return row?.likeCount ?? 0;
}

export async function likeArticle(articleId: string, userId: string) {
  await requirePublishedArticle(articleId);
  try {
    await prisma.like.create({ data: { articleId, userId } });
    const updated = await prisma.article.update({
      where: { id: articleId },
      data: { likeCount: { increment: 1 } },
      select: { likeCount: true },
    });
    return { liked: true, created: true, likeCount: updated.likeCount };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        liked: true,
        created: false,
        likeCount: await fetchLikeCount(articleId),
      };
    }
    throw error;
  }
}

export async function unlikeArticle(articleId: string, userId: string) {
  await requirePublishedArticle(articleId);
  const removed = await prisma.like.deleteMany({ where: { articleId, userId } });
  if (removed.count > 0) {
    const updated = await prisma.article.update({
      where: { id: articleId },
      data: { likeCount: { decrement: 1 } },
      select: { likeCount: true },
    });
    return { liked: false, removed: true, likeCount: updated.likeCount };
  }
  return {
    liked: false,
    removed: false,
    likeCount: await fetchLikeCount(articleId),
  };
}

export async function createComment(
  articleId: string,
  userId: string,
  body: string,
  parentId?: string,
) {
  await requirePublishedArticle(articleId);

  let depth = 0;
  let rootId: string | null = null;

  if (parentId) {
    const parent = await prisma.comment.findFirst({
      where: { id: parentId, articleId, isHidden: false },
      select: { id: true, depth: true, parentId: true },
    });
    if (!parent) {
      throw new AppError(404, "Comment not found", "COMMENT_NOT_FOUND");
    }
    if (parent.depth >= COMMENT_MAX_DEPTH) {
      throw new AppError(400, "Cannot reply to this comment", "INVALID_COMMENT_PARENT");
    }
    depth = parent.depth + 1;
    rootId = parent.id;
  }

  const comment = await prisma.$transaction(async (tx) => {
    const created = await tx.comment.create({
      data: {
        articleId,
        authorId: userId,
        body,
        parentId: parentId ?? null,
        rootId,
        depth,
      },
    });
    await tx.article.update({
      where: { id: articleId },
      data: { commentCount: { increment: 1 } },
    });
    if (parentId) {
      await tx.comment.update({
        where: { id: parentId },
        data: { replyCount: { increment: 1 } },
      });
    }
    return created;
  });

  const author = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, displayName: true, slug: true, avatar: true },
  });
  return mapCommentRow(comment, author ?? undefined);
}

export async function deleteComment(commentId: string, userId: string) {
  const comment = await prisma.comment.findUnique({ where: { id: commentId } });
  if (!comment || comment.isHidden) {
    throw new AppError(404, "Comment not found", "COMMENT_NOT_FOUND");
  }
  if (comment.authorId !== userId) {
    throw new AppError(403, "You can only delete your own comment", "FORBIDDEN");
  }

  await prisma.$transaction(async (tx) => {
    const rows = await tx.$queryRaw<{ count: number }[]>`
      WITH RECURSIVE doomed AS (
        SELECT id FROM comments WHERE id = ${commentId}
        UNION
        SELECT c.id FROM comments c INNER JOIN doomed d ON c.parent_id = d.id
      )
      SELECT COUNT(*)::int AS count FROM doomed
    `;
    const count = Number(rows[0]?.count ?? 1);
    if (comment.parentId) {
      await tx.comment.update({
        where: { id: comment.parentId },
        data: { replyCount: { decrement: 1 } },
      });
    }
    await tx.$executeRaw`
      UPDATE articles
      SET comment_count = GREATEST(0, comment_count - ${count})
      WHERE id = ${comment.articleId}
    `;
    await tx.comment.delete({ where: { id: commentId } });
  });
}

export async function listComments(articleId: string) {
  const comments = await prisma.comment.findMany({
    where: { articleId, isHidden: false },
    orderBy: { createdAt: "asc" },
  });
  const authorIds = [...new Set(comments.map((c) => c.authorId))];
  const authors = await prisma.user.findMany({
    where: { id: { in: authorIds } },
    select: { id: true, displayName: true, slug: true, avatar: true },
  });
  const map = new Map(authors.map((a) => [a.id, a]));

  return comments.map((c) => {
    const author = map.get(c.authorId);
    return mapCommentRow(c, author);
  });
}

export async function bookmarkArticle(articleId: string, userId: string) {
  await requirePublishedArticle(articleId);
  try {
    await prisma.bookmark.create({ data: { articleId, userId } });
    return { bookmarked: true, created: true };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return { bookmarked: true, created: false };
    }
    throw error;
  }
}

export async function unbookmarkArticle(articleId: string, userId: string) {
  await requirePublishedArticle(articleId);
  const removed = await prisma.bookmark.deleteMany({ where: { articleId, userId } });
  return { bookmarked: false, removed: removed.count > 0 };
}

export async function listBookmarks(userId: string) {
  const bookmarks = await prisma.bookmark.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      article: true,
    },
  });

  return bookmarks
    .filter((b) => b.article.status === "published")
    .map((b) => ({
      id: b.article.id,
      title: b.article.title,
      slug: b.article.slug,
      subtitle: b.article.subtitle,
      domains: b.article.domains,
      coverImage: b.article.coverImage ?? null,
      publishedAt: b.article.publishedAt,
    }));
}

export async function followUser(followerId: string, followingId: string) {
  if (followerId === followingId) {
    throw new AppError(400, "Cannot follow yourself", "INVALID_FOLLOW");
  }
  const target = await prisma.user.findUnique({ where: { id: followingId } });
  if (!target || target.isSuspended) {
    throw new AppError(404, "User not found", "USER_NOT_FOUND");
  }
  try {
    await prisma.follow.create({ data: { followerId, followingId } });
    return { following: true, created: true };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return { following: true, created: false };
    }
    throw error;
  }
}

export async function unfollowUser(followerId: string, followingId: string) {
  const removed = await prisma.follow.deleteMany({ where: { followerId, followingId } });
  return { following: false, removed: removed.count > 0 };
}

export async function listFollows(followerId: string, page: number, limit: number) {
  const where = { followerId, following: { isSuspended: false } };
  const [total, rows] = await Promise.all([
    prisma.follow.count({ where }),
    prisma.follow.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        following: {
          select: {
            id: true,
            displayName: true,
            slug: true,
            headline: true,
            avatar: true,
          },
        },
      },
    }),
  ]);

  return {
    users: rows.map((row) => ({
      id: row.following.id,
      displayName: row.following.displayName,
      slug: row.following.slug,
      headline: row.following.headline,
      avatar: row.following.avatar ?? null,
    })),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function hideComment(commentId: string) {
  try {
    const comment = await prisma.comment.update({
      where: { id: commentId },
      data: { isHidden: true },
    });
    return { id: comment.id, isHidden: true };
  } catch {
    throw new AppError(404, "Comment not found", "COMMENT_NOT_FOUND");
  }
}
