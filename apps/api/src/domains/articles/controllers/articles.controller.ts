import type { FastifyReply, FastifyRequest } from "fastify";
import {
  articleListQuerySchema,
  createArticleSchema,
  readingProgressSchema,
  updateArticleSchema,
} from "@civblogs/shared";
import { z } from "zod";
import { parseBody, parseParams, parseQuery } from "../../../shared/validation/parse.js";
import { requireAuth } from "../../auth/auth.plugin.js";
import {
  createArticle,
  deleteArticle,
  getArticleBySlug,
  listArticles,
  updateArticle,
} from "../services/articles.service.js";
import { incrementArticleViews } from "../../analytics/services/analytics.service.js";
import { recordArticleRead, saveReadingProgress } from "../../reading-history/services/reading-history.service.js";

const slugParams = z.object({ slug: z.string().min(1) });
const articleIdParams = z.object({ articleId: z.string().min(1) });

export async function createArticleController(request: FastifyRequest, reply: FastifyReply) {
  const user = requireAuth(request, reply);
  const body = parseBody(createArticleSchema, request);
  const article = await createArticle(user.id, body);
  return reply
    .status(201)
    .header("Location", `/api/articles/${article.id}`)
    .send({ article });
}

export async function updateArticleController(request: FastifyRequest, reply: FastifyReply) {
  const user = requireAuth(request, reply);
  const { articleId } = parseParams(articleIdParams, request);
  const body = parseBody(updateArticleSchema, request);
  const article = await updateArticle(articleId, user.id, body, user.role === "admin");
  return reply.send({ article });
}

export async function deleteArticleController(request: FastifyRequest, reply: FastifyReply) {
  const user = requireAuth(request, reply);
  const { articleId } = parseParams(articleIdParams, request);
  await deleteArticle(articleId, user.id, user.role === "admin");
  return reply.status(204).send();
}

export async function getArticleBySlugController(request: FastifyRequest, reply: FastifyReply) {
  const { slug } = parseParams(slugParams, request);
  const article = await getArticleBySlug(slug, request.currentUser?.id);
  if (article.status === "published") {
    await incrementArticleViews(article.id);
    article.viewCount += 1;
    const viewerId = request.currentUser?.id;
    if (viewerId) {
      try {
        await recordArticleRead(viewerId, article.id);
      } catch {
        /* history is best-effort; do not block the read */
      }
    }
  }
  return reply.send({ article });
}

export async function listArticlesController(request: FastifyRequest, reply: FastifyReply) {
  const query = parseQuery(articleListQuerySchema, request);
  let authorId = query.authorId;

  if (authorId === "me") {
    const user = requireAuth(request, reply);
    authorId = user.id;
  }

  const result = await listArticles(
    { ...query, authorId },
    request.currentUser?.id,
  );
  return reply.send(result);
}

export async function saveReadingProgressController(request: FastifyRequest, reply: FastifyReply) {
  const user = requireAuth(request, reply);
  const { articleId } = parseParams(articleIdParams, request);
  const body = parseBody(readingProgressSchema, request);
  const result = await saveReadingProgress(user.id, articleId, body.progress);
  return reply.send(result);
}
