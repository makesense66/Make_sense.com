import type { GuestbookMessage, NewGuestbookMessage } from "../lib/db/schema"

// The database fills omitted default fields; these values are never inserted.
export const withDefaults: NewGuestbookMessage = { content: "仅供类型检查" }
export const withReview: NewGuestbookMessage = { content: "仅供类型检查", status: "approved", reviewedAt: new Date() }
// @ts-expect-error content must be supplied.
export const missingContent: NewGuestbookMessage = {}
// @ts-expect-error unknown moderation statuses must not type-check.
export const invalidStatus: NewGuestbookMessage = { content: "类型检查", status: "published" }
export const selectedStatus: GuestbookMessage["status"] = "rejected"
