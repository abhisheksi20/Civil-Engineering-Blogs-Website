import type { FastifyReply, FastifyRequest } from "fastify";
import { createCommentSchema, followListQuerySchema } from "@civblogs/shared";
import { z } from "zod";
import { parseBody, parseParams, parseQuery } from "../../../shared/validation/parse.js";
import { requireAuth, requireAdmin } from "../../auth/auth.plugin.js";
import {
  bookmarkArticle,
  createComment,
  deleteComment,
  followUser,
  hideComment,
  likeArticle,
  listBookmarks,
  listComments,
  listFollows,
  unbookmarkArticle,
  unfollowUser,
  unlikeArticle,
} from "../services/engagement.service.js";

const articleIdParams = z.object({ articleId: z.string().min(1) });
const userIdParams = z.object({ userId: z.string().min(1) });
const commentIdParams = z.object({ commentId: z.string().min(1) });

export async function likeController(request: FastifyRequest, reply: FastifyReply) {
  const user = requireAuth(request, reply);
  const { articleId } = parseParams(articleIdParams, request);
  const result = await likeArticle(articleId, user.id);
  return reply.send(result);
}

export async function unlikeController(request: FastifyRequest, reply: FastifyReply) {
  const user = requireAuth(request, reply);
  const { articleId } = parseParams(articleIdParams, request);
  const result = await unlikeArticle(articleId, user.id);
  return reply.send(result);
}

export async function createCommentController(request: FastifyRequest, reply: FastifyReply) {
  const user = requireAuth(request, reply);
  const { articleId } = parseParams(articleIdParams, request);
  const body = parseBody(createCommentSchema, request);
  const comment = await createComment(articleId, user.id, body.body, body.parentId);
  return reply.status(201).header("Location", `/api/comments/${comment.id}`).send({ comment });
}

export async function deleteCommentController(request: FastifyRequest, reply: FastifyReply) {
  const user = requireAuth(request, reply);
  const { commentId } = parseParams(commentIdParams, request);
  await deleteComment(commentId, user.id);
  return reply.status(204).send();
}

export async function listCommentsController(request: FastifyRequest, reply: FastifyReply) {
  const { articleId } = parseParams(articleIdParams, request);
  const comments = await listComments(articleId);
  return reply.send({ comments });
}

export async function bookmarkController(request: FastifyRequest, reply: FastifyReply) {
  const user = requireAuth(request, reply);
  const { articleId } = parseParams(articleIdParams, request);
  const result = await bookmarkArticle(articleId, user.id);
  return reply.send(result);
}

export async function unbookmarkController(request: FastifyRequest, reply: FastifyReply) {
  const user = requireAuth(request, reply);
  const { articleId } = parseParams(articleIdParams, request);
  const result = await unbookmarkArticle(articleId, user.id);
  return reply.send(result);
}

export async function listBookmarksController(request: FastifyRequest, reply: FastifyReply) {
  const user = requireAuth(request, reply);
  const bookmarks = await listBookmarks(user.id);
  return reply.send({ bookmarks });
}

export async function followController(request: FastifyRequest, reply: FastifyReply) {
  const user = requireAuth(request, reply);
  const { userId } = parseParams(userIdParams, request);
  const result = await followUser(user.id, userId);
  return reply.send(result);
}

export async function unfollowController(request: FastifyRequest, reply: FastifyReply) {
  const user = requireAuth(request, reply);
  const { userId } = parseParams(userIdParams, request);
  const result = await unfollowUser(user.id, userId);
  return reply.send(result);
}

export async function listFollowsController(request: FastifyRequest, reply: FastifyReply) {
  const user = requireAuth(request, reply);
  const query = parseQuery(followListQuerySchema, request);
  const result = await listFollows(user.id, query.page, query.limit);
  return reply.send(result);
}

const hideCommentBody = z.object({
  isHidden: z.literal(true).default(true),
});

export async function hideCommentController(request: FastifyRequest, reply: FastifyReply) {
  requireAdmin(request, reply);
  const { commentId } = parseParams(commentIdParams, request);
  parseBody(hideCommentBody, request);
  const result = await hideComment(commentId);
  return reply.send(result);
}
