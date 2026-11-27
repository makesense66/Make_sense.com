"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { formError, statusMessage } from "../client"

export function MessageForm() {
  const [nickname, setNickname] = useState("")
  const [content, setContent] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const active = useRef<AbortController | null>(null)
  const interrupted = useRef(false)
  const count = Array.from(content.trim()).length
  useEffect(() => {
    let cancelled = false
    void Promise.resolve().then(() => {
      if (!cancelled && interrupted.current) {
        interrupted.current = false
        setSubmitting(false)
        setError("网络异常，未能确认提交结果。内容已保留，请稍后确认，避免连续重复提交。")
      }
    })
    return () => {
      cancelled = true
      const controller = active.current
      active.current = null
      if (controller) { interrupted.current = true; controller.abort() }
    }
  }, [])
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (active.current) return
    setNotice("")
    const invalid = formError(nickname, content)
    if (invalid) { setError(invalid); return }
    // Assign before awaiting: React state alone cannot synchronously lock submissions.
    const controller = new AbortController()
    active.current = controller
    setSubmitting(true)
    setError("")
    const timer = setTimeout(() => controller.abort(), 20_000)
    try {
      const response = await fetch("/api/guestbook", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname, content }), signal: controller.signal,
      })
      if (active.current !== controller) return
      if (response.status !== 201) { setError(statusMessage(response.status)); return }
      setContent("")
      setNotice("留言已提交，审核通过后会显示")
    } catch {
      if (active.current === controller) setError("网络异常，未能确认提交结果。内容已保留，请稍后确认，避免连续重复提交。")
    } finally {
      clearTimeout(timer)
      if (active.current === controller) {
        active.current = null
        setSubmitting(false)
      }
    }
  }
  return (
    <section aria-labelledby="guestbook-form-heading" className="screen-line-bottom isolate space-y-4 p-4 after:z-1 sm:p-6">
      <div className="space-y-1">
        <h2 id="guestbook-form-heading" className="text-lg font-medium">写一条留言</h2>
        <p id="guestbook-review-note" className="text-sm leading-6 text-muted-foreground">匿名也欢迎。留言经站长审核后公开，请勿填写个人敏感信息。</p>
      </div>
      <form onSubmit={submit} noValidate aria-describedby="guestbook-review-note" aria-busy={submitting}>
        <fieldset disabled={submitting} className="min-w-0 space-y-4">
          <legend className="sr-only">留言内容</legend>
          <div className="space-y-2">
            <label htmlFor="guestbook-nickname" className="text-sm font-medium">昵称 <span className="font-normal text-muted-foreground">（选填）</span></label>
            <Input id="guestbook-nickname" name="nickname" value={nickname} onChange={event => { setNickname(event.target.value); setError(""); setNotice("") }} placeholder="匿名访客" autoComplete="nickname" aria-describedby="guestbook-nickname-help" aria-invalid={Array.from(nickname.trim()).length > 40} />
            <p id="guestbook-nickname-help" className="text-xs text-muted-foreground">最多 40 个字符，留空使用匿名访客</p>
          </div>
          <div className="space-y-2">
            <label htmlFor="guestbook-content" className="text-sm font-medium">留言正文 <span className="text-muted-foreground">（必填）</span></label>
            <Textarea id="guestbook-content" name="content" value={content} onChange={event => { setContent(event.target.value); setError(""); setNotice("") }} rows={5} className="min-h-32 resize-y" placeholder="留下问候、想法，或者聊聊这个博客…" required aria-describedby="guestbook-count guestbook-form-error" aria-invalid={count > 500 || (!!error && !content.trim()) || content.includes("\0")} />
            <p id="guestbook-count" className={`text-right text-xs ${count > 500 ? "text-destructive" : "text-muted-foreground"}`}>{count} / 500 字符</p>
          </div>
          <Button type="submit" disabled={submitting}>{submitting ? "正在提交…" : "提交留言"}</Button>
        </fieldset>
        <p id="guestbook-form-error" role="alert" className="mt-3 text-sm text-destructive">{error}</p>
        <p role="status" className="mt-3 text-sm text-muted-foreground">{notice}</p>
      </form>
    </section>
  )
}
