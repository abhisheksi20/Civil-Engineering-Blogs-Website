import type { FastifyPluginAsync } from "fastify";
import {
  createReportController,
  listReportsController,
  resolveReportController,
} from "../controllers/moderation.controller.js";

export const moderationRoutes: FastifyPluginAsync = async (app) => {
  app.post("/reports", createReportController);
  app.get("/reports", listReportsController);
  app.patch("/reports/:id", resolveReportController);
};
