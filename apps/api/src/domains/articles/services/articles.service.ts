import {
  findInvalidArticleImageUrls,
  isCloudinaryDeliveryUrl,
  sanitizeTipTapDocument,
  type ArticleListQuery,
  type CreateArticleInput,
  type MediaAsset,
  type TipTapDoc,
  type UpdateArticleInput,
} from "@civblogs/shared";
import {
  Prisma,
  type Article,
  type ArticleStatus,
} from "../../../infrastructure/postgres/db-types.js";
import { env } from "../../../config/env.js";
import { AppError } from "../../../shared/errors/app-error.js";
import { prisma } from "../../../infrastructure/postgres/prisma.js";

function assertAllowedArticleMedia(content: TipTapDoc, coverImage?: MediaAsset | null) {
  const cloudName = env.CLOUDINARY_CLOUD_NAME.trim();
  if (!cloudName) return;

  const invalid = findInvalidArticleImageUrls(content, cloudName);
  if (invalid.length > 0) {
    throw new AppError(
      400,
      "Inline images must be uploaded through CivBlogs (Cloudinary).",
      "INVALID_IMAGE_URL",
    );
  }

  if (coverImage?.url && !isCloudinaryDeliveryUrl(coverImage.url, cloudName)) {
    throw new AppError(
      400,
      "Cover image must be uploaded through CivBlogs (Cloudinary).",
      "INVALID_IMAGE_URL",
    );
  }
}

const articleListSelect = {
  id: true,
  authorId: true,
  title: true,
  subtitle: true,
  slug: true,
  domains: true,
  tags: true,
  contentType: true,
  coverImage: true,
  status: true,
  wordCount: true,
  viewCount: true,
  likeCount: true,
  commentCount: true,
  publishedAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.ArticleSelect;

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

async function uniqueArticleSlug(title: string): Promise<string> {
  const base = slugify(title) || "article";
  let candidate = base;
  let i = 0;
  while (await prisma.article.findUnique({ where: { slug: candidate } })) {
    i += 1;
    candidate = `${base}-${i}`;
  }
  return candidate;
}

export function extractTextFromTipTap(doc: TipTapDoc | Record<string, unknown>): string {
  const parts: string[] = [];

  function walk(node: unknown) {
    if (!node || typeof node !== "object") return;
    const n = node as { text?: string; content?: unknown[] };
    if (typeof n.text === "string") parts.push(n.text);
    if (Array.isArray(n.content)) n.content.forEach(walk);
  }

  walk(doc);
  return parts.join(" ").replace(/\s+/g, " ").trim();
}

function wordCountFromContent(content: TipTapDoc | Record<string, unknown>): number {
  const text = extractTextFromTipTap(content);
  if (!text) return 0;
  return text.split(/\s+/).filter(Boolean).length;
}

function serializeArticle(
  article: Article,
  bodyContent: unknown,
  author?: { displayName: string; slug: string; avatar: unknown } | null,
) {
  return {
    id: article.id,
    authorId: article.authorId,
    author: author
      ? {
          displayName: author.displayName,
          slug: author.slug,
          avatar: author.avatar ?? null,
        }
      : undefined,
    title: article.title,
    subtitle: article.subtitle,
    slug: article.slug,
    content:
      bodyContent && typeof bodyContent === "object"
        ? sanitizeTipTapDocument(bodyContent as TipTapDoc)
        : bodyContent,
    domains: article.domains,
    tags: article.tags,
    contentType: article.contentType,
    coverImage: article.coverImage ?? null,
    status: article.status,
    wordCount: article.wordCount,
    viewCount: article.viewCount,
    likeCount: article.likeCount,
    commentCount: article.commentCount,
    publishedAt: article.publishedAt,
    createdAt: article.createdAt,
    updatedAt: article.updatedAt,
  };
}

export async function createArticle(authorId: string, input: CreateArticleInput) {
  const slug = await uniqueArticleSlug(input.title);
  const status = input.status as ArticleStatus;
  const safeContent = sanitizeTipTapDocument(input.content);
  assertAllowedArticleMedia(safeContent, input.coverImage);
  const contentJson = safeContent as Prisma.InputJsonValue;

  const article = await prisma.$transaction(async (tx) => {
    const created = await tx.article.create({
      data: {
        authorId,
        title: input.title,
        subtitle: input.subtitle ?? "",
        slug,
        domains: input.domains,
        tags: (input.tags ?? []).map((t) => t.toLowerCase()),
        contentType: input.contentType,
        coverImage: input.coverImage ?? undefined,
        status,
        wordCount: wordCountFromContent(safeContent),
        publishedAt: status === "published" ? new Date() : null,
      },
    });
    await tx.articleContent.create({
      data: { articleId: created.id, content: contentJson },
    });
    return created;
  });

  return serializeArticle(article, safeContent);
}

export async function updateArticle(
  articleId: string,
  authorId: string,
  input: UpdateArticleInput,
  isAdmin = false,
) {
  const article = await prisma.article.findUnique({ where: { id: articleId } });
  if (!article) throw new AppError(404, "Article not found", "ARTICLE_NOT_FOUND");
  if (!isAdmin && article.authorId !== authorId) {
    throw new AppError(403, "Not allowed to edit this article", "FORBIDDEN");
  }

  const data: Prisma.ArticleUpdateInput = {};
  if (input.title !== undefined) data.title = input.title;
  if (input.subtitle !== undefined) data.subtitle = input.subtitle;
  if (input.content !== undefined) {
    data.wordCount = wordCountFromContent(input.content);
  }
  if (input.domains !== undefined) data.domains = input.domains;
  if (input.tags !== undefined) data.tags = input.tags.map((t) => t.toLowerCase());
  if (input.contentType !== undefined) data.contentType = input.contentType;
  if (input.coverImage !== undefined) {
    data.coverImage =
      input.coverImage === null ? Prisma.JsonNull : (input.coverImage as Prisma.InputJsonValue);
  }

  if (input.status !== undefined) {
    const nextStatus = input.status as ArticleStatus;
    if (nextStatus === "published" && article.status !== "published") {
      data.publishedAt = new Date();
    }
    data.status = nextStatus;
  }

  const safeContent =
    input.content !== undefined ? sanitizeTipTapDocument(input.content) : undefined;
  const contentJson =
    safeContent !== undefined ? (safeContent as Prisma.InputJsonValue) : undefined;

  if (safeContent !== undefined || input.coverImage !== undefined) {
    let contentForMediaCheck: TipTapDoc = safeContent ?? { type: "doc", content: [] };
    if (safeContent === undefined) {
      const body = await prisma.articleContent.findUnique({ where: { articleId } });
      contentForMediaCheck = (body?.content ?? { type: "doc", content: [] }) as TipTapDoc;
    }
    const coverForCheck =
      input.coverImage !== undefined
        ? input.coverImage
        : ((article.coverImage as MediaAsset | null) ?? null);
    assertAllowedArticleMedia(contentForMediaCheck, coverForCheck ?? undefined);
  }

  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.article.update({ where: { id: articleId }, data });
    if (contentJson !== undefined) {
      await tx.articleContent.upsert({
        where: { articleId },
        create: { articleId, content: contentJson },
        update: { content: contentJson },
      });
    }
    return row;
  });

  let bodyContent: unknown = safeContent;
  if (bodyContent === undefined) {
    const body = await prisma.articleContent.findUnique({ where: { articleId } });
    bodyContent = body?.content ?? { type: "doc", content: [] };
  }

  return serializeArticle(updated, bodyContent);
}

export async function deleteArticle(articleId: string, authorId: string, isAdmin = false) {
  const article = await prisma.article.findUnique({ where: { id: articleId } });
  if (!article) throw new AppError(404, "Article not found", "ARTICLE_NOT_FOUND");
  if (!isAdmin && article.authorId !== authorId) {
    throw new AppError(403, "Not allowed to delete this article", "FORBIDDEN");
  }
  await prisma.article.delete({ where: { id: articleId } });
}

export async function getArticleBySlug(slug: string, viewerId?: string) {
  const article = await prisma.article.findUnique({
    where: { slug: slug.toLowerCase() },
    include: { body: true },
  });
  if (!article) throw new AppError(404, "Article not found", "ARTICLE_NOT_FOUND");

  const isOwner = viewerId && article.authorId === viewerId;
  if (article.status !== "published" && !isOwner) {
    throw new AppError(404, "Article not found", "ARTICLE_NOT_FOUND");
  }

  const author = await prisma.user.findUnique({
    where: { id: article.authorId },
    select: { displayName: true, slug: true, avatar: true },
  });

  const { body, ...meta } = article;
  const serialized = serializeArticle(
    meta,
    body?.content ?? { type: "doc", content: [] },
    author,
  );

  if (!viewerId) {
    return serialized;
  }

  const [likeRow, bookmarkRow, followRow] = await Promise.all([
    prisma.like.findUnique({
      where: { articleId_userId: { articleId: article.id, userId: viewerId } },
    }),
    prisma.bookmark.findUnique({
      where: { articleId_userId: { articleId: article.id, userId: viewerId } },
    }),
    viewerId !== article.authorId
      ? prisma.follow.findUnique({
          where: {
            followerId_followingId: { followerId: viewerId, followingId: article.authorId },
          },
        })
      : Promise.resolve(null),
  ]);

  return {
    ...serialized,
    viewerHasLiked: Boolean(likeRow),
    viewerHasBookmarked: Boolean(bookmarkRow),
    viewerFollowsAuthor: viewerId !== article.authorId ? Boolean(followRow) : false,
  };
}

export async function listArticles(query: ArticleListQuery, viewerId?: string) {
  const where: Prisma.ArticleWhereInput = {};

  if (query.authorId) {
    where.authorId = query.authorId;
    if (!viewerId || viewerId !== query.authorId) {
      where.status = "published";
    } else if (query.status) {
      where.status = query.status as ArticleStatus;
    }
  } else {
    where.status = (query.status ?? "published") as ArticleStatus;
  }

  if (query.domain) where.domains = { has: query.domain };
  if (query.tag) where.tags = { has: query.tag.toLowerCase() };
  if (query.contentType) where.contentType = query.contentType;
  if (query.q) {
    where.OR = [
      { title: { contains: query.q, mode: "insensitive" } },
      { subtitle: { contains: query.q, mode: "insensitive" } },
    ];
  }

  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    prisma.article.findMany({
      where,
      select: articleListSelect,
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      skip,
      take: query.limit,
    }),
    prisma.article.count({ where }),
  ]);

  const authorIds = [...new Set(items.map((a) => a.authorId))];
  const authors = await prisma.user.findMany({
    where: { id: { in: authorIds } },
    select: { id: true, displayName: true, slug: true, avatar: true },
  });
  const authorMap = new Map(authors.map((a) => [a.id, a]));

  return {
    items: items.map((article) => {
      const author = authorMap.get(article.authorId);
      return {
        id: article.id,
        authorId: article.authorId,
        author: author
          ? {
              displayName: author.displayName,
              slug: author.slug,
              avatar: author.avatar ?? null,
            }
          : undefined,
        title: article.title,
        subtitle: article.subtitle,
        slug: article.slug,
        domains: article.domains,
        tags: article.tags,
        contentType: article.contentType,
        coverImage: article.coverImage ?? null,
        status: article.status,
        wordCount: article.wordCount,
        viewCount: article.viewCount,
        likeCount: article.likeCount,
        commentCount: article.commentCount,
        publishedAt: article.publishedAt,
        createdAt: article.createdAt,
        updatedAt: article.updatedAt,
      };
    }),
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  };
}

export async function getArticleById(id: string) {
  const article = await prisma.article.findUnique({ where: { id } });
  if (!article) throw new AppError(404, "Article not found", "ARTICLE_NOT_FOUND");
  return article;
}
