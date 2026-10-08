import type { FastifyPluginAsync } from "fastify";
import {
  followController,
  listBookmarksController,
  listFollowsController,
  unfollowController,
} from "../../engagement/controllers/engagement.controller.js";
import { listReadingHistoryController } from "../../reading-history/controllers/reading-history.controller.js";
import {
  getPublicProfileController,
  suspendUserController,
  updateMeController,
} from "../controllers/users.controller.js";

export const usersRoutes: FastifyPluginAsync = async (app) => {
  app.patch("/me", updateMeController);
  app.get("/me/bookmarks", listBookmarksController);
  app.get("/me/reading-history", listReadingHistoryController);
  app.get("/me/follows", listFollowsController);
  app.post("/me/follows/:userId", followController);
  app.delete("/me/follows/:userId", unfollowController);

  app.post("/:id/suspend", suspendUserController);
  app.get("/:slug", getPublicProfileController);
};
