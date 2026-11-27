export class GuestbookInputError extends Error {}

export type MessageInput = { nickname: string; content: string }
export type MessagePage = { page: number; limit: number }

export function validateMessage(input: unknown): MessageInput {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new GuestbookInputError("留言必须是 JSON 对象")
  }
  const data = input as Record<string, unknown>
  if (Object.keys(data).some(key => key !== "nickname" && key !== "content")) {
    throw new GuestbookInputError("只允许提交昵称和正文")
  }
  if (typeof data.content !== "string" || (data.nickname !== undefined && typeof data.nickname !== "string")) {
    throw new GuestbookInputError("昵称和正文必须是字符串")
  }
  const content = data.content.trim()
  const nickname = (data.nickname as string | undefined)?.trim() || "匿名访客"
  if (!content || Array.from(content).length > 500 || content.includes("\0")) {
    throw new GuestbookInputError("正文须为 1 至 500 个字符，且不能包含空字符")
  }
  if (Array.from(nickname).length > 40 || nickname.includes("\0")) {
    throw new GuestbookInputError("昵称最多 40 个字符，且不能包含空字符")
  }
  return { nickname, content }
}

export function validatePage(page = 1, limit = 20): MessagePage {
  if (!Number.isSafeInteger(page) || page < 1 || page > 1000 || !Number.isSafeInteger(limit) || limit < 1 || limit > 50) {
    throw new GuestbookInputError("page 须为 1 至 1000，limit 须为 1 至 50 的整数")
  }
  return { page, limit }
}

export function parsePage(params: URLSearchParams): MessagePage {
  for (const key of params.keys()) {
    if (!["page", "limit"].includes(key) || params.getAll(key).length !== 1) {
      throw new GuestbookInputError("无效或重复的分页参数")
    }
  }
  function integer(key: string, fallback: number) {
    const value = params.get(key)
    if (value === null) return fallback
    if (!/^[1-9]\d{0,3}$/.test(value)) throw new GuestbookInputError("分页参数必须为正整数")
    return Number(value)
  }
  return validatePage(integer("page", 1), integer("limit", 20))
}
