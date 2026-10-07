import type { FastifyPluginAsync } from "fastify";
import { hideCommentController } from "../../engagement/controllers/engagement.controller.js";

export const commentsRoutes: FastifyPluginAsync = async (app) => {
  app.patch("/:commentId", hideCommentController);
};
