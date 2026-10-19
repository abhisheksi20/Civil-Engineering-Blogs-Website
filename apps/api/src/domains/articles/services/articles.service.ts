import {
  FEED_WINDOW_DAYS,
  findInvalidArticleImageUrls,
  isCloudinaryDeliveryUrl,
  sanitizeTipTapDocument,
  trendingScore,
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
  seriesTitle: true,
  seriesPart: true,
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

function seriesWrite(input: { seriesTitle?: string; seriesPart?: number }) {
  if (input.seriesTitle === undefined && input.seriesPart === undefined) return null;
  const title = (input.seriesTitle ?? "").trim();
  if (!title) return { seriesTitle: "", seriesPart: null };
  if (input.seriesPart == null) {
    throw new AppError(400, "Add a part number for this series.", "VALIDATION_ERROR");
  }
  return { seriesTitle: title, seriesPart: input.seriesPart };
}

async function loadSeries(
  article: { id: string; authorId: string; seriesTitle: string; seriesPart: number | null },
  includeThisDraft: boolean,
) {
  const title = article.seriesTitle.trim();
  if (!title || article.seriesPart == null) return null;
  const rows = await prisma.article.findMany({
    where: {
      authorId: article.authorId,
      seriesPart: { not: null },
      seriesTitle: { equals: title, mode: "insensitive" },
      OR: [{ status: "published" }, ...(includeThisDraft ? [{ id: article.id }] : [])],
    },
    orderBy: [{ seriesPart: "asc" }, { publishedAt: "asc" }],
    select: { id: true, slug: true, title: true, seriesPart: true },
  });
  if (rows.length === 0) return null;
  const total = Math.max(...rows.map((row) => row.seriesPart ?? 0));
  return {
    title,
    part: article.seriesPart,
    total,
    parts: rows.map((row) => ({
      slug: row.slug,
      title: row.title,
      part: row.seriesPart,
      current: row.id === article.id,
    })),
  };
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
    seriesTitle: article.seriesTitle,
    seriesPart: article.seriesPart,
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
        ...(seriesWrite(input) ?? {}),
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
  const series = seriesWrite(input);
  if (series) {
    data.seriesTitle = series.seriesTitle;
    data.seriesPart = series.seriesPart;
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
  const series = await loadSeries(article, Boolean(isOwner));
  const serialized = {
    ...serializeArticle(
      meta,
      body?.content ?? { type: "doc", content: [] },
      author,
    ),
    series,
  };

  if (!viewerId) {
    return serialized;
  }

  const [likeRow, bookmarkRow, followRow, historyRow] = await Promise.all([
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
    prisma.articleReadHistory.findUnique({
      where: { userId_articleId: { userId: viewerId, articleId: article.id } },
      select: { progress: true },
    }),
  ]);

  return {
    ...serialized,
    viewerHasLiked: Boolean(likeRow),
    viewerHasBookmarked: Boolean(bookmarkRow),
    viewerFollowsAuthor: viewerId !== article.authorId ? Boolean(followRow) : false,
    viewerProgress: historyRow?.progress ?? null,
  };
}

type ListedArticle = Prisma.ArticleGetPayload<{ select: typeof articleListSelect }>;

function mapListedArticles(
  items: ListedArticle[],
  authorMap: Map<string, { id: string; displayName: string; slug: string; avatar: unknown }>,
) {
  return items.map((article) => {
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
      seriesTitle: article.seriesTitle,
      seriesPart: article.seriesPart,
      createdAt: article.createdAt,
      updatedAt: article.updatedAt,
    };
  });
}

async function authorsFor(items: { authorId: string }[]) {
  const authorIds = [...new Set(items.map((a) => a.authorId))];
  const authors = await prisma.user.findMany({
    where: { id: { in: authorIds } },
    select: { id: true, displayName: true, slug: true, avatar: true },
  });
  return new Map(authors.map((a) => [a.id, a]));
}

function feedWindowStart(now = new Date()): Date {
  const since = new Date(now);
  since.setUTCDate(since.getUTCDate() - FEED_WINDOW_DAYS);
  return since;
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
  const q = query.q?.trim();
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { subtitle: { contains: q, mode: "insensitive" } },
      { tags: { has: q.toLowerCase() } },
      { author: { displayName: { contains: q, mode: "insensitive" } } },
    ];
  }

  const publicSort = query.authorId ? undefined : query.sort;
  if (publicSort === "following") {
    if (!viewerId) {
      throw new AppError(401, "Sign in to see stories from people you follow", "UNAUTHORIZED");
    }
    const follows = await prisma.follow.findMany({
      where: { followerId: viewerId },
      select: { followingId: true },
    });
    where.authorId = { in: follows.map((row) => row.followingId) };
    where.status = "published";
  }
  if (publicSort === "latest" || publicSort === "trending") {
    where.publishedAt = { gte: feedWindowStart() };
  }
  if (publicSort === "trending") {
    const engagement = {
      OR: [
        { likeCount: { gt: 0 } },
        { commentCount: { gt: 0 } },
        { viewCount: { gt: 0 } },
      ],
    };
    where.AND = [...(Array.isArray(where.AND) ? where.AND : where.AND ? [where.AND] : []), engagement];
  }

  const skip = (query.page - 1) * query.limit;

  if (publicSort === "trending") {
    const ranked = await prisma.article.findMany({
      where,
      select: {
        id: true,
        likeCount: true,
        commentCount: true,
        viewCount: true,
        publishedAt: true,
      },
    });
    ranked.sort((a, b) => {
      const byScore = trendingScore(b) - trendingScore(a);
      if (byScore !== 0) return byScore;
      return (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0);
    });
    const pageIds = ranked.slice(skip, skip + query.limit).map((row) => row.id);
    const items =
      pageIds.length === 0
        ? []
        : await prisma.article.findMany({
            where: { id: { in: pageIds } },
            select: articleListSelect,
          });
    const byId = new Map(items.map((item) => [item.id, item]));
    const ordered = pageIds.flatMap((id) => {
      const item = byId.get(id);
      return item ? [item] : [];
    });
    const authorMap = await authorsFor(ordered);
    return {
      items: mapListedArticles(ordered, authorMap),
      meta: {
        page: query.page,
        limit: query.limit,
        total: ranked.length,
        totalPages: Math.max(1, Math.ceil(ranked.length / query.limit)),
      },
    };
  }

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

  const authorMap = await authorsFor(items);

  return {
    items: mapListedArticles(items, authorMap),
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
