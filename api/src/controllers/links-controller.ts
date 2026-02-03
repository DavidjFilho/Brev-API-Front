import { FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import { createLinkUseCase } from "../use-cases/links/create-link.js";
import { deleteLinkUseCase } from "../use-cases/links/delete-link.js";
import { exportLinksToCsvUseCase } from "../use-cases/links/export-links-to-csv.js";
import { getLinkAndIncrementUseCase } from "../use-cases/links/get-link-and-increment.js";
import { getRedirectTargetUseCase } from "../use-cases/links/get-redirect-target.js";
import { incrementAccessUseCase } from "../use-cases/links/increment-access.js";
import { listLinksUseCase } from "../use-cases/links/list-links.js";

const createLinkSchema = z.object({
  originalUrl: z.string().url(),
  customCode: z.string().optional(),
});

const paginationSchema = z.object({
  limit: z.coerce.number().int().min(1).max(200).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

const shortCodeSchema = z.string().regex(/^[a-zA-Z0-9_-]{4,32}$/);

export class LinksController {
  private parseCode(request: FastifyRequest, reply: FastifyReply) {
    const params = z
      .object({ code: shortCodeSchema })
      .safeParse(request.params);
    if (!params.success) {
      reply.status(400).send({ message: "Código inválido." });
      return null;
    }

    return params.data.code;
  }

  private badRequest(reply: FastifyReply, message: string, issues?: unknown) {
    return reply.status(400).send(issues ? { message, issues } : { message });
  }

  private notFound(reply: FastifyReply) {
    return reply.status(404).send({ message: "Link não encontrado." });
  }

  async create(request: FastifyRequest, reply: FastifyReply) {
    const body = createLinkSchema.safeParse(request.body);
    if (!body.success) {
      return this.badRequest(reply, "Payload inválido.", body.error.format());
    }

    const { originalUrl, customCode } = body.data;

    if (customCode && !shortCodeSchema.safeParse(customCode).success) {
      return this.badRequest(reply, "URL encurtada mal formatada.");
    }

    const result = await createLinkUseCase(originalUrl, customCode);

    if (!result.ok) {
      return reply.status(409).send({ message: "URL encurtada já existente." });
    }

    return reply.status(201).send(result.data);
  }

  async delete(request: FastifyRequest, reply: FastifyReply) {
    const code = this.parseCode(request, reply);
    if (!code) return;

    const deleted = await deleteLinkUseCase(code);
    if (!deleted) {
      return this.notFound(reply);
    }

    return reply.status(204).send();
  }

  async get(request: FastifyRequest, reply: FastifyReply) {
    const code = this.parseCode(request, reply);
    if (!code) return;

    const link = await getLinkAndIncrementUseCase(code);
    if (!link) {
      return this.notFound(reply);
    }

    return reply.send(link);
  }

  async list(request: FastifyRequest, reply: FastifyReply) {
    const query = paginationSchema.safeParse(request.query);
    if (!query.success) {
      return this.badRequest(reply, "Parâmetros inválidos.");
    }

    const { limit, offset } = query.data;
    const items = await listLinksUseCase(limit, offset);

    return reply.send({ items, limit, offset });
  }

  async incrementAccess(request: FastifyRequest, reply: FastifyReply) {
    const code = this.parseCode(request, reply);
    if (!code) return;

    const updated = await incrementAccessUseCase(code);
    if (!updated) {
      return this.notFound(reply);
    }

    return reply.send(updated);
  }

  async exportCsv(_request: FastifyRequest, reply: FastifyReply) {
    const result = await exportLinksToCsvUseCase();
    if (!result.ok) {
      return reply
        .status(500)
        .send({ message: "Exportação CSV não configurada." });
    }

    return reply.send(result.data);
  }

  async redirect(request: FastifyRequest, reply: FastifyReply) {
    const code = this.parseCode(request, reply);
    if (!code) return;

    const target = await getRedirectTargetUseCase(code);
    if (!target) {
      return this.notFound(reply);
    }

    return reply.redirect(target);
  }
}
