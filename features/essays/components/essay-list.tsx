"use client"

import { type CSSProperties, useState } from "react"

import type { Essay } from "../types/essay"
import { EssayCard } from "./essay-card"
import styles from "./macrame-wall.module.css"

export function EssayList({ essays }: { essays: Essay[] }) {
  const [order, setOrder] = useState<"desc" | "asc">("desc")
  const sortedEssays = [...essays].sort((a, b) => {
    const comparison = a.date === b.date ? 0 : a.date < b.date ? -1 : 1
    return order === "asc" ? comparison : -comparison
  })

  return (
    <section aria-label="随笔列表">
      <div className={styles.toolbar}>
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
        <p className={styles.testNote}>
          当前包含明确标注的功能测试随笔，用于验收页面，不代表作者真实经历。
        </p>
      )}
      {sortedEssays.length > 0 ? (
        <div className={styles.board}>
          <ul className={styles.wall} style={{ "--essay-count": sortedEssays.length } as CSSProperties}>
            {sortedEssays.map((essay) => (
              <li key={essay.slug} className={styles.hanging}>
                <span aria-hidden="true" className={styles.head} />
                <span aria-hidden="true" className={styles.bead} />
                <EssayCard essay={essay} />
                <span aria-hidden="true" className={styles.tail} />
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className={styles.empty}>还没有发布随笔，之后再来看看吧。</p>
      )}
    </section>
  )
}
