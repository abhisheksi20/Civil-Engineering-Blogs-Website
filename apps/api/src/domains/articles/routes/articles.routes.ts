import type { FastifyPluginAsync } from "fastify";
import {
  bookmarkController,
  createCommentController,
  likeController,
  listCommentsController,
  unbookmarkController,
  unlikeController,
} from "../../engagement/controllers/engagement.controller.js";
import {
  createArticleController,
  deleteArticleController,
  getArticleBySlugController,
  listArticlesController,
  saveReadingProgressController,
  updateArticleController,
} from "../controllers/articles.controller.js";

export const articlesRoutes: FastifyPluginAsync = async (app) => {
  app.get("/", listArticlesController);
  app.post("/", createArticleController);
  app.get("/by-slug/:slug", getArticleBySlugController);

  app.get("/:articleId/comments", listCommentsController);
  app.post("/:articleId/comments", createCommentController);
  app.post("/:articleId/likes", likeController);
  app.delete("/:articleId/likes", unlikeController);
  app.post("/:articleId/bookmarks", bookmarkController);
  app.delete("/:articleId/bookmarks", unbookmarkController);
  app.patch("/:articleId/reading-progress", saveReadingProgressController);

  app.patch("/:articleId", updateArticleController);
  app.delete("/:articleId", deleteArticleController);
};
