import { eq } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";
import { db } from "../../db/index.js";
import { links } from "../../db/schema.js";
import { buildShortUrl } from "./build-short-url.js";

function createShortCode() {
  return uuidv4().replace(/-/g, "").slice(0, 8);
}

export async function createLinkUseCase(originalUrl: string, customCode?: string) {
  const shortCode = customCode ?? createShortCode();

  const existing = await db.select({ id: links.id }).from(links).where(eq(links.shortCode, shortCode)).limit(1);
  console.log(existing);
  if (existing.length > 0) {
    return { ok: false, reason: "conflict" };
  }

  const [created] = await db.insert(links).values({ originalUrl, shortCode }).returning({
    id: links.id,
    originalUrl: links.originalUrl,
    shortCode: links.shortCode,
    accessCount: links.accessCount,
    createdAt: links.createdAt
  });

  return {
    ok: true,
    data: {
      id: created.id,
      originalUrl: created.originalUrl,
      shortCode: created.shortCode,
      shortUrl: buildShortUrl(created.shortCode),
      accessCount: created.accessCount,
      createdAt: created.createdAt
    }
  };
}
