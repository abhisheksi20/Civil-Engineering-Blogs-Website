import type { FastifyPluginAsync } from "fastify";
import { getUploadSignatureController } from "../controllers/media.controller.js";

export const mediaRoutes: FastifyPluginAsync = async (app) => {
  app.get("/signature", getUploadSignatureController);
};
