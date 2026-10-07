import type { FastifyPluginAsync } from "fastify";
import {
  loginController,
  logoutController,
  meController,
  registerController,
} from "../controllers/auth.controller.js";

const authRateLimit = {
  config: {
    rateLimit: {
      max: 15,
      timeWindow: "1 minute",
    },
  },
};

export const authRoutes: FastifyPluginAsync = async (app) => {
  app.post("/register", authRateLimit, registerController);
  app.post("/login", authRateLimit, loginController);
  app.post("/logout", authRateLimit, logoutController);
  app.get("/me", authRateLimit, meController);
};
