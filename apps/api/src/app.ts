import Fastify from "fastify";
import cors from "@fastify/cors";
import rateLimit from "@fastify/rate-limit";
import { env } from "./config/env.js";
import { corsOriginAllowed } from "./config/cors-origins.js";
import { errorHandler } from "./shared/errors/error-handler.js";
import { authPlugin } from "./domains/auth/auth.plugin.js";
import { authRoutes } from "./domains/auth/routes/auth.routes.js";
import { feedbackRoutes } from "./domains/feedback/routes/feedback.routes.js";
import { usersRoutes } from "./domains/users/routes/users.routes.js";
import { articlesRoutes } from "./domains/articles/routes/articles.routes.js";
import { mediaRoutes } from "./domains/media/routes/media.routes.js";
import { commentsRoutes } from "./domains/comments/routes/comments.routes.js";
import { moderationRoutes } from "./domains/moderation/routes/moderation.routes.js";
import {
  productUpdatesRoutes,
  userProductUpdatesRoutes,
} from "./domains/product-updates/routes/product-updates.routes.js";

export async function buildApp() {
  const app = Fastify({
    logger: env.NODE_ENV !== "test",
  });

  await app.register(cors, {
    origin: (origin, cb) => {
      if (corsOriginAllowed(env, origin)) {
        cb(null, origin ?? true);
        return;
      }
      cb(new Error("Not allowed by CORS"), false);
    },
    credentials: true,
  });

  await app.register(rateLimit, {
    max: 200,
    timeWindow: "1 minute",
  });

  app.setErrorHandler(errorHandler);

  await app.register(authPlugin);

  app.get("/health", async () => ({
    ok: true,
    service: "civblogs-api",
    timestamp: new Date().toISOString(),
  }));

  await app.register(authRoutes, { prefix: "/api/auth" });
  await app.register(feedbackRoutes, { prefix: "/api/feedback" });
  await app.register(usersRoutes, { prefix: "/api/users" });
  await app.register(articlesRoutes, { prefix: "/api/articles" });
  await app.register(mediaRoutes, { prefix: "/api/media" });
  await app.register(commentsRoutes, { prefix: "/api/comments" });
  await app.register(moderationRoutes, { prefix: "/api/moderation" });
  await app.register(productUpdatesRoutes, { prefix: "/api/product-updates" });
  await app.register(userProductUpdatesRoutes, {
    prefix: "/api/users/me/product-updates",
  });

  return app;
}
