import { eq, sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import { links } from "../../db/schema.js";

export async function getRedirectTargetUseCase(code: string) {
  const [link] = await db
    .select({
      id: links.id,
      originalUrl: links.originalUrl
    })
    .from(links)
    .where(eq(links.shortCode, code))
    .limit(1);

  if (!link) {
    return null;
  }

  await db
    .update(links)
    .set({ accessCount: sql`${links.accessCount} + 1` })
    .where(eq(links.id, link.id));

  return link.originalUrl;
}

