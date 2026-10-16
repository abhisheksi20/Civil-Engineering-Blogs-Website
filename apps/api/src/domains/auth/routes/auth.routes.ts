import type { FastifyPluginAsync } from "fastify";
import { env } from "../../../config/env.js";
import {
  deleteAccountController,
  emailVerificationPreviewController,
  loginController,
  logoutController,
  meController,
  registerController,
  requestEmailVerificationController,
} from "../controllers/auth.controller.js";

const authRateLimit = {
  config: {
    rateLimit: {
      max: 15,
      timeWindow: "1 minute",
    },
  },
};

const emailVerificationRateLimit = {
  config: {
    rateLimit: {
      max: 8,
      timeWindow: "15 minutes",
    },
  },
};

export const authRoutes: FastifyPluginAsync = async (app) => {
  app.post("/register", authRateLimit, registerController);
  app.post(
    "/email-verifications",
    emailVerificationRateLimit,
    requestEmailVerificationController,
  );
  if (env.NODE_ENV !== "production") {
    app.get(
      "/email-verifications/preview",
      authRateLimit,
      emailVerificationPreviewController,
    );
  }
  app.post("/login", authRateLimit, loginController);
  app.post("/logout", authRateLimit, logoutController);
  app.delete("/account", authRateLimit, deleteAccountController);
  app.get("/me", authRateLimit, meController);
};
