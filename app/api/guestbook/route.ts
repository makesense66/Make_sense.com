import { getSiteUrl } from "@/lib/site-url.mjs"
import { createMessage, listApprovedMessages } from "@/features/guestbook/repository"
import { acceptRequest } from "@/features/guestbook/rate-limit"
import { GuestbookInputError, parsePage, validateMessage } from "@/features/guestbook/validation"

class HttpError extends Error {
  constructor(readonly status: number, message: string) { super(message) }
}
function json(data: unknown, 
  status = 200, 
  extra: Record<string, string> = {}) 
  {
  return Response.json(data, { 
    status, 
    headers: { "Cache-Control": "no-store", ...extra } 
  })
}
function failure(error: unknown) {
  if (error instanceof GuestbookInputError) return json({ error: error.message }, 400)
  if (error instanceof HttpError) return json({ error: error.message }, error.status)
  return json({ error: "留言服务暂时不可用，请稍后再试" }, 500)
}
function limited(method: "get" | "post") {
  const { allowed, retryAfter } = acceptRequest(method)
  return allowed ? null : json({ error: "请求过于频繁，请稍后再试" }, 429, { "Retry-After": String(retryAfter) })
}

async function readBody(request: Request): Promise<unknown> {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    throw new HttpError(415, "请使用 application/json")
  }
  const length = request.headers.get("content-length")
  if (length !== null && (!/^\d+$/.test(length) || Number(length) > 4096)) {
    throw new HttpError(413, "请求体不能超过 4096 字节")
  }
  if (!request.body) throw new HttpError(400, "请求体不能为空")
  const reader = request.body.getReader()
  let timer: ReturnType<typeof setTimeout> | undefined
  const read = async () => {
    let bytes = 0
    let text = ""
    const decoder = new TextDecoder("utf-8", { fatal: true })
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      bytes += value.byteLength
      if (bytes > 4096) throw new HttpError(413, "请求体不能超过 4096 字节")
      text += decoder.decode(value, { stream: true })
    }
    return JSON.parse(text + decoder.decode()) as unknown
  }
  try {
    return await Promise.race([read(), new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new HttpError(408, "读取请求超时")), 5000)
    })])
  } catch (error) {
    if (error instanceof HttpError) throw error
    throw new HttpError(400, "请求体须为有效的 UTF-8 JSON")
  } finally {
    clearTimeout(timer)
    void reader.cancel().catch(() => {})
  }
}

export async function POST(request: Request) {
  try {
    const origin = request.headers.get("origin")
    // A configured public origin also works behind an HTTPS-terminating proxy.
    // Local development preserves Host without trusting X-Forwarded-Host.
    const publicOrigin = getSiteUrl()
    const expectedOrigin = publicOrigin ?? new URL(request.url)
    const host = request.headers.get("host")
    if (!publicOrigin && host) expectedOrigin.host = host
    if (request.headers.get("sec-fetch-site") === "cross-site" || (origin !== null && origin !== expectedOrigin.origin)) {
      return json({ error: "不接受跨站提交" }, 403)
    }
    const rateLimit = limited("post")
    if (rateLimit) return rateLimit
    const input = validateMessage(await readBody(request))
    const message = await createMessage(input)
    return json({ message }, 201)
  } catch (error) { return failure(error) }
}

export async function GET(request: Request) {
  try {
    const rateLimit = limited("get")
    if (rateLimit) return rateLimit
    const { page, limit } = parsePage(new URL(request.url).searchParams)
    return json(await listApprovedMessages(page, limit))
  } catch (error) { return failure(error) }
}
