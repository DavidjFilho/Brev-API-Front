import Fastify from "fastify";
import cors from "@fastify/cors";
import { linksRoutes } from "./routes/links.js";

export const app = Fastify({ logger: true });

await app.register(cors, { origin: true });
await app.register(linksRoutes);

