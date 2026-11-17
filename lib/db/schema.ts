import { index, pgEnum, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core"

export const guestbookMessageStatus = pgEnum("guestbook_message_status", [
  "pending",
  "approved",
  "rejected",
])

export const guestbookMessages = pgTable("guestbook_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  nickname: varchar("nickname", { length: 40 }).default("匿名访客").notNull(),
  content: varchar("content", { length: 500 }).notNull(),
  status: guestbookMessageStatus("status").default("pending").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
}, (table) => [
  index("guestbook_messages_status_created_at_idx").on(table.status, table.createdAt.desc()),
])

export type GuestbookMessage = typeof guestbookMessages.$inferSelect
export type NewGuestbookMessage = typeof guestbookMessages.$inferInsert
