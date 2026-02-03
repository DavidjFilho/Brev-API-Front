import { eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { links } from "../../db/schema.js";

export async function deleteLinkUseCase(code: string) {
  const deleted = await db.delete(links).where(eq(links.shortCode, code)).returning();
  return deleted.length > 0;
}

