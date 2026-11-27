import "server-only"

import { desc, eq } from "drizzle-orm"
import { getDb } from "@/lib/db"
import { guestbookMessages } from "@/lib/db/schema"
import { validateMessage, validatePage } from "./validation"

export async function createMessage(input: unknown) {
  const { nickname, content } = validateMessage(input)
  const [message] = await getDb().insert(guestbookMessages)
    .values({ nickname, content, status: "pending" })
    .returning({ id: guestbookMessages.id, status: guestbookMessages.status, createdAt: guestbookMessages.createdAt })
  return message
}

export async function listApprovedMessages(page = 1, limit = 20) {
  validatePage(page, limit)
  const messages = await getDb().select({
    id: guestbookMessages.id,
    nickname: guestbookMessages.nickname,
    content: guestbookMessages.content,
    createdAt: guestbookMessages.createdAt,
  }).from(guestbookMessages)
    .where(eq(guestbookMessages.status, "approved"))
    .orderBy(desc(guestbookMessages.createdAt), desc(guestbookMessages.id))
    .limit(limit + 1).offset((page - 1) * limit)
  return { messages: messages.slice(0, limit), page, limit, hasMore: messages.length > limit }
}
