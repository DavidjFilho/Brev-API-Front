import { integer, pgTable, serial, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const links = pgTable("links", {
  id: serial("id").primaryKey(),
  shortCode: varchar("short_code", { length: 32 }).notNull().unique(),
  originalUrl: text("original_url").notNull(),
  accessCount: integer("access_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

