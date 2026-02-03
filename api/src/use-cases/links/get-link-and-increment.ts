import { eq, sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import { links } from "../../db/schema.js";
import { buildShortUrl } from "./build-short-url.js";

export async function getLinkAndIncrementUseCase(code: string) {
  const [link] = await db
    .select({
      id: links.id,
      originalUrl: links.originalUrl,
      shortCode: links.shortCode,
      accessCount: links.accessCount,
      createdAt: links.createdAt
    })
    .from(links)
    .where(eq(links.shortCode, code))
    .limit(1);

  if (!link) {
    return null;
  }

  const [updated] = await db
    .update(links)
    .set({ accessCount: sql`${links.accessCount} + 1` })
    .where(eq(links.id, link.id))
    .returning({ accessCount: links.accessCount });

  return {
    id: link.id,
    originalUrl: link.originalUrl,
    shortCode: link.shortCode,
    shortUrl: buildShortUrl(link.shortCode),
    accessCount: updated?.accessCount ?? link.accessCount,
    createdAt: link.createdAt
  };
}

