import "server-only"

// An instance-wide ceiling, not identity-based or distributed rate limiting.
const state = globalThis as typeof globalThis & {
  __guestbookRequests?: { start: number; get: number; post: number }
}
export function acceptRequest(method: "get" | "post", now = Date.now()) {
  if (!state.__guestbookRequests || now - state.__guestbookRequests.start >= 60_000) {
    state.__guestbookRequests = { start: now, get: 0, post: 0 }
  }
  const bucket = state.__guestbookRequests
  const allowed = bucket[method] < (method === "post" ? 20 : 120)
  if (allowed) bucket[method]++
  return { allowed, retryAfter: Math.max(1, Math.ceil((bucket.start + 60_000 - now) / 1000)) }
}
