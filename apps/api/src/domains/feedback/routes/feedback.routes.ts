import type { FastifyPluginAsync } from "fastify";
import { createFeedbackController } from "../controllers/feedback.controller.js";

const feedbackRateLimit = {
  config: {
    rateLimit: {
      max: 5,
      timeWindow: "15 minutes",
    },
  },
};

export const feedbackRoutes: FastifyPluginAsync = async (app) => {
  app.post("/", feedbackRateLimit, createFeedbackController);
};
