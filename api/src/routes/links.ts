import { FastifyInstance } from "fastify";
import { LinksController } from "../controllers/links-controller.js";

export async function linksRoutes(app: FastifyInstance) {
  const controller = new LinksController();

  app.post("/links", controller.create.bind(controller));
  app.delete("/links/:code", controller.delete.bind(controller));
  app.get("/links/:code", controller.get.bind(controller));
  app.get("/links", controller.list.bind(controller));
  app.post("/links/:code/access", controller.incrementAccess.bind(controller));
  app.get("/links/export", controller.exportCsv.bind(controller));
  app.get("/:code", controller.redirect.bind(controller));
}

