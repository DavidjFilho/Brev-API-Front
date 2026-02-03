import { eq, sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import { links } from "../../db/schema.js";
import { buildShortUrl } from "./build-short-url.js";

export async function incrementAccessUseCase(code: string) {
  const [updated] = await db
    .update(links)
    .set({ accessCount: sql`${links.accessCount} + 1` })
    .where(eq(links.shortCode, code))
    .returning({
      id: links.id,
      originalUrl: links.originalUrl,
      shortCode: links.shortCode,
      accessCount: links.accessCount,
      createdAt: links.createdAt
    });

  if (!updated) {
    return null;
  }

  return {
    id: updated.id,
    originalUrl: updated.originalUrl,
    shortCode: updated.shortCode,
    shortUrl: buildShortUrl(updated.shortCode),
    accessCount: updated.accessCount,
    createdAt: updated.createdAt
  };
}

