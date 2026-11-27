"use client"

import { useState } from "react"

import { RESOURCE_CATEGORIES, type Resource, type ResourceCategory } from "../types/resource"
import { ResourceCard } from "./resource-card"

export function ResourceList({ resources }: { resources: Resource[] }) {
  const [category, setCategory] = useState<ResourceCategory | "全部">("全部")
  const filtered = category === "全部" ? resources : resources.filter((resource) => resource.category === category)

  return (
    <section aria-label="精选资源">
      {resources.some((resource) => resource.isExample) && (
        <p className="screen-line-bottom isolate p-4 text-xs after:z-1 leading-6 text-muted-foreground">
          当前为功能示例资源，不代表站长的使用经历或真实推荐评价；正式内容后续替换。
        </p>
      )}
      <div className="screen-line-bottom isolate space-y-3 p-4 after:z-1">
        <div className="flex flex-wrap gap-2" role="group" aria-label="资源分类">
          {(["全部", ...RESOURCE_CATEGORIES] as const).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={category === item}
              aria-controls="resource-results"
              onClick={() => setCategory(item)}
              className={"cursor-pointer rounded-md border border-line px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/50 " + (category === item ? "bg-foreground text-background" : "bg-background text-muted-foreground hover:bg-accent-muted")}
            >
              {item}
            </button>
          ))}
        </div>
        <p role="status" className="text-xs text-muted-foreground">共 {filtered.length} 个资源</p>
      </div>
      <div id="resource-results">
        {filtered.length > 0 ? (
          <ul className="grid gap-4 p-4 sm:grid-cols-2">
            {filtered.map((resource) => <li key={resource.id} className="min-w-0"><ResourceCard resource={resource} /></li>)}
          </ul>
        ) : (
          <p className="p-8 text-center text-sm text-muted-foreground">
            {resources.length === 0 ? "还没有添加资源，之后再来看看吧。" : "这个分类还没有资源，试试其他分类吧。"}
          </p>
        )}
      </div>
    </section>
  )
}
