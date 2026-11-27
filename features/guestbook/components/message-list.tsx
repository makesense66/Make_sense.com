"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { mergeMessages, parseMessagePage, statusMessage, type PublicMessage } from "../client"

export function MessageList() {
  const [messages, setMessages] = useState<PublicMessage[]>([])
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const active = useRef<AbortController | null>(null)
  const sequence = useRef(0)
  const requestPage = useCallback(async (nextPage: number) => {
    if (active.current) return
    const controller = new AbortController()
    active.current = controller
    setLoading(true)
    setError("")
    const ticket = ++sequence.current
    const timer = setTimeout(() => controller.abort(), 20_000)
    try {
      const response = await fetch(`/api/guestbook?page=${nextPage}&limit=20`, { signal: controller.signal, cache: "no-store" })
      if (ticket !== sequence.current) return
      if (!response.ok) {
        setError(statusMessage(response.status))
        return
      }
      const data = parseMessagePage(await response.json(), nextPage)
      if (ticket !== sequence.current) return
      setMessages(previous => mergeMessages(nextPage === 1 ? [] : previous, data.messages))
      setPage(data.page)
      setHasMore(data.hasMore)
    } catch {
      if (ticket === sequence.current) setError("留言加载失败，请检查网络后重试。")
    } finally {
      clearTimeout(timer)
      if (ticket === sequence.current) {
        active.current = null
        setLoading(false)
      }
    }
  }, [])
  const cancelRequest = useCallback(() => {
    ++sequence.current
    active.current?.abort()
    active.current = null
  }, [])
  useEffect(() => {
    let cancelled = false
    void Promise.resolve().then(() => { if (!cancelled) void requestPage(1) })
    return () => { cancelled = true; cancelRequest() }
  }, [requestPage, cancelRequest])
  function loadNext() {
    if (active.current) return
    setLoading(true)
    setError("")
    void requestPage(page + 1)
  }
  return (
    <section aria-labelledby="guestbook-list-heading" className="space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="guestbook-list-heading" className="text-lg font-medium">公开留言</h2>
        <p className="text-xs text-muted-foreground">已显示 {messages.length} 条</p>
      </div>
      <div aria-busy={loading}>
        <ul className="space-y-3">
          {messages.map(message => (
            <li key={message.id} className="min-w-0 rounded-xl border border-line p-4">
              <article className="space-y-3">
                <header className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="min-w-0 text-sm font-medium [overflow-wrap:anywhere]">{message.nickname}</h3>
                  <time dateTime={message.createdAt} className="text-xs text-muted-foreground">
                    {new Date(message.createdAt).toLocaleString("zh-CN", { dateStyle: "medium", timeStyle: "short" })}
                  </time>
                </header>
                <p className="whitespace-pre-wrap text-sm leading-7 [overflow-wrap:anywhere]">{message.content}</p>
              </article>
            </li>
          ))}
        </ul>
        {!loading && !error && page > 0 && messages.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">还没有公开留言，来留下第一声问候吧。</p>}
      </div>
      {loading && <p role="status" className="py-3 text-center text-sm text-muted-foreground">正在加载留言…</p>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {!loading && (error || hasMore) && (
        <div className="text-center"><Button type="button" variant="outline" onClick={loadNext}>{error ? "重试加载" : "加载更多"}</Button></div>
      )}
      {!loading && !error && !hasMore && messages.length > 0 && <p className="text-center text-xs text-muted-foreground">已显示全部公开留言</p>}
    </section>
  )
}
