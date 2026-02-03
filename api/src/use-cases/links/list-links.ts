import { db } from "../../db/index.js";
import { links } from "../../db/schema.js";
import { buildShortUrl } from "./build-short-url.js";

export async function listLinksUseCase(limit: number, offset: number) {
  const rows = await db
    .select({
      originalUrl: links.originalUrl,
      shortCode: links.shortCode,
      accessCount: links.accessCount,
      createdAt: links.createdAt
    })
    .from(links)
    .orderBy(links.createdAt)
    .limit(limit)
    .offset(offset);

  return rows.map((row) => ({
    originalUrl: row.originalUrl,
    shortCode: row.shortCode,
    shortUrl: buildShortUrl(row.shortCode),
    accessCount: row.accessCount,
    createdAt: row.createdAt
  }));
}

