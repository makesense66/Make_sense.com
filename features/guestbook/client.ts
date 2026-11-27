export type PublicMessage = { id: string; nickname: string; content: string; createdAt: string }
export type MessagePage = { messages: PublicMessage[]; page: number; limit: number; hasMore: boolean }

const statusMessages: Record<number, string> = {
  400: "输入不合法，请检查昵称和正文后重试。",
  403: "请求来源校验失败，请刷新页面后重试。",
  408: "请求超时，请稍后再试。",
  413: "请求内容过大，请缩短留言后重试。",
  415: "请求格式错误，请刷新页面后重试。",
  429: "请求过于频繁，请稍后再试。",
  500: "留言服务暂时不可用，请稍后再试。",
}
export function statusMessage(status: number) {
  return statusMessages[status] ?? "留言请求失败，请稍后重试。"
}
export function formError(nickname: string, content: string) {
  if (!content.trim()) return "请填写留言正文。"
  if (Array.from(content.trim()).length > 500) return "正文不能超过 500 个字符。"
  if (Array.from(nickname.trim()).length > 40) return "昵称不能超过 40 个字符。"
  if (nickname.includes("\0") || content.includes("\0")) return "昵称和正文不能包含空字符。"
  return ""
}
export function mergeMessages(current: PublicMessage[], incoming: PublicMessage[]) {
  const seen = new Set(current.map(message => message.id))
  return [...current, ...incoming.filter(message => {
    if (seen.has(message.id)) return false
    seen.add(message.id)
    return true
  })]
}
export function parseMessagePage(value: unknown, requestedPage: number): MessagePage {
  if (!value || typeof value !== "object") throw new Error("Invalid page")
  const data = value as MessagePage
  if (data.page !== requestedPage || data.limit !== 20 || typeof data.hasMore !== "boolean" || !Array.isArray(data.messages)) throw new Error("Invalid page")
  for (const message of data.messages) {
    if (!message || typeof message.id !== "string" || typeof message.nickname !== "string" || typeof message.content !== "string" || typeof message.createdAt !== "string" || !Number.isFinite(Date.parse(message.createdAt))) throw new Error("Invalid message")
  }
  return data
}
