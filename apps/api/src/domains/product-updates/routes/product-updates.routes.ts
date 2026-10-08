import type { FastifyPluginAsync } from "fastify";
import {
  acknowledgeProductUpdatesController,
  createProductUpdateController,
  listProductUpdatesController,
  updateProductUpdateController,
} from "../controllers/product-updates.controller.js";

export const productUpdatesRoutes: FastifyPluginAsync = async (app) => {
  app.get("/", listProductUpdatesController);
  app.post("/", createProductUpdateController);
  app.patch("/:productUpdateId", updateProductUpdateController);
};

export const userProductUpdatesRoutes: FastifyPluginAsync = async (app) => {
  app.patch("/ack", acknowledgeProductUpdatesController);
};
