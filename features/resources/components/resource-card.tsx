import { ArrowUpRightIcon } from "lucide-react"

import { getResourceHref } from "../lib/resource-url"
import type { Resource } from "../types/resource"
import { ResourceIcon } from "./resource-icon"

export function ResourceCard({ resource }: { resource: Resource }) {
  const href = getResourceHref(resource.url)
  const content = (
    <>
      <div className="flex items-start gap-3">
        <ResourceIcon key={resource.icon ?? "default"} icon={resource.icon} />
        <div className="min-w-0 flex-1 space-y-1">
          {resource.isExample && <p className="text-xs text-muted-foreground">示例资源</p>}
          <h2 className="text-lg leading-snug font-medium break-words">{resource.name}</h2>
          <span className="inline-block rounded border border-line px-2 py-0.5 text-xs text-muted-foreground">{resource.category}</span>
        </div>
        {href && <ArrowUpRightIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
      </div>
      <p className="text-sm leading-6 break-words text-muted-foreground">{resource.description}</p>
      {resource.recommendation && (
        <div className="space-y-1 border-t border-line pt-3">
          <p className="text-xs font-medium">推荐理由</p>
          <p className="text-sm leading-6 break-words text-muted-foreground">{resource.recommendation}</p>
        </div>
      )}
    </>
  )
  const className = "flex h-full min-w-0 flex-col gap-3 rounded-xl border border-line bg-background p-4"

  return (
    <article className="h-full min-w-0">
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={resource.name + "（新标签页打开）"}
          className={className + " transition-colors hover:bg-accent-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/50"}
        >
          {content}
        </a>
      ) : (
        <div className={className}>
          {content}
          <p className="text-xs text-muted-foreground">链接暂不可用</p>
        </div>
      )}
    </article>
  )
}
