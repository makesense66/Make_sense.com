import Link from "next/link"

import type { Essay } from "../types/essay"
import { EssayCover } from "./essay-cover"

export function EssayCard({ essay }: { essay: Essay }) {
  return (
    <article className="h-full min-w-0">
      <Link
        href={`/essays/${essay.slug}`}
        className="flex h-full min-w-0 flex-col gap-3 rounded-lg p-2 transition-colors hover:bg-accent-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30"
      >
        <EssayCover key={essay.coverImage ?? "no-cover"} coverImage={essay.coverImage} />
        <div className="flex flex-1 flex-col gap-2 p-2">
          {essay.isTestData && <span className="text-xs text-muted-foreground">功能测试数据</span>}
          <h2 className="text-lg leading-snug font-medium break-words text-balance">{essay.title}</h2>
          <time dateTime={essay.date} className="text-xs text-muted-foreground">{essay.date}</time>
          <p className="text-sm leading-6 break-words text-muted-foreground">{essay.summary}</p>
        </div>
      </Link>
    </article>
  )
}
