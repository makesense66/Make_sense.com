"use client"

import { useState } from "react"

import type { Essay } from "../types/essay"
import { EssayCard } from "./essay-card"

export function EssayList({ essays }: { essays: Essay[] }) {
  const [order, setOrder] = useState<"desc" | "asc">("desc")
  const sortedEssays = [...essays].sort((a, b) => {
    const comparison = a.date === b.date ? 0 : a.date < b.date ? -1 : 1
    return order === "asc" ? comparison : -comparison
  })

  return (
    <section aria-label="随笔列表">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
        <p role="status" className="text-sm text-muted-foreground">共 {essays.length} 篇随笔</p>
        <label className="flex items-center gap-2 text-sm">
          发布时间
          <select
            value={order}
            onChange={(event) => setOrder(event.target.value === "asc" ? "asc" : "desc")}
            disabled={essays.length === 0}
            className="max-w-full rounded-md border border-border bg-background px-2 py-1 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30"
            aria-label="随笔时间排序"
          >
            <option value="desc">时间倒序（最新在前）</option>
            <option value="asc">时间正序（最早在前）</option>
          </select>
        </label>
      </div>
      {essays.some((essay) => essay.isTestData) && (
        <p className="border-b border-line p-4 text-xs leading-6 text-muted-foreground">
          当前包含明确标注的功能测试随笔，用于验收页面，不代表作者真实经历。
        </p>
      )}
      {sortedEssays.length > 0 ? (
        <ul className="grid gap-4 p-4 sm:grid-cols-2">
          {sortedEssays.map((essay) => <li key={essay.slug} className="min-w-0"><EssayCard essay={essay} /></li>)}
        </ul>
      ) : (
        <p className="p-8 text-center text-sm text-muted-foreground">还没有发布随笔，之后再来看看吧。</p>
      )}
    </section>
  )
}
