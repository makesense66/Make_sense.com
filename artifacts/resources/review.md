# 资源推荐 MVP 人工审查材料

范围：仅 resources 页面与独立 features/resources 模块。现有导航已包含 /resources，因此没有修改导航。未新增依赖，未修改博客、随笔、全局样式或图片。

数据：三条官方入口示例，均用 isExample 标注；不是站长使用记录或真实评价。recommendation 为可选字段，示例中仅放明确的排版占位说明。category 为固定四值 TypeScript 联合类型。

设计：沿用 SectionPage 与现有主题色，基础两列/单列卡片；原生按钮本地 useState 筛选；统一 URL 解析仅允许 http/https；非法地址渲染非链接卡片；合法地址使用原生 a/target=_blank/rel=noopener noreferrer。可选图标缺失、非法或失败时显示 Globe 默认图标，图标地址变化通过 key 重置失败状态。

验证：TypeScript与相关Lint通过；生产构建第一次被现有Next版本安全提醒中断，原命令重试后退出码0，未执行升级。15项组件/URL断言、20项生产浏览器验收通过；全部空数组通过真实ResourceList的服务端渲染断言验证，分类空状态通过浏览器验证。

待站长提供：正式资源清单、真实推荐理由和可选图标。

以下为关键文件完整内容；实际Git差异位于changes.diff，新增未跟踪文件对照/dev/null生成，不以空diff表示没有修改。

图标加载期间也显示默认图标，成功后替换，失败后保留默认图标。

## app/resources/page.tsx

```tsx
import type { Metadata } from "next"

import { SectionPage } from "@/components/section-page"
import { ResourceList } from "@/features/resources/components/resource-list"
import { RESOURCES } from "@/features/resources/data/resources"

export const metadata: Metadata = {
  title: "资源推荐",
  description: "精选开发工具、AI 工具、学习资源与设计灵感。",
}

export default function ResourcesPage() {
  return (
    <SectionPage title="资源推荐" description="精选开发工具、AI 工具、学习资源与设计灵感。">
      <ResourceList resources={RESOURCES} />
    </SectionPage>
  )
}
```

## features/resources/types/resource.ts

```tsx
export type ResourceCategory = "开发工具" | "AI 工具" | "学习资源" | "设计灵感"

export const RESOURCE_CATEGORIES: ResourceCategory[] = ["开发工具", "AI 工具", "学习资源", "设计灵感"]

export type Resource = {
  id: string
  name: string
  description: string
  recommendation?: string
  url: string
  category: ResourceCategory
  icon?: string
  isExample?: boolean
}
```

## features/resources/data/resources.ts

```tsx
import type { Resource } from "../types/resource"

// 页面功能示例，不代表站长使用经历或真实推荐；正式内容由站长后续替换。
export const RESOURCES: Resource[] = [
  {
    id: "example-vscode",
    name: "Visual Studio Code",
    description: "代码编辑器的官方介绍与下载入口。",
    url: "https://code.visualstudio.com/",
    category: "开发工具",
    icon: "https://code.visualstudio.com/favicon.ico",
    isExample: true,
  },
  {
    id: "example-chatgpt",
    name: "ChatGPT",
    description: "OpenAI 的对话式 AI 工具入口。",
    url: "https://chatgpt.com/",
    category: "AI 工具",
    isExample: true,
  },
  {
    id: "example-mdn",
    name: "MDN Web Docs",
    description: "Web 技术文档、参考资料与示例入口。",
    recommendation: "此处演示后续填写的推荐理由；这是示例占位，不是站长的真实评价。",
    url: "https://developer.mozilla.org/zh-CN/",
    category: "学习资源",
    isExample: true,
  },
]
```

## features/resources/lib/resource-url.ts

```tsx
export function getResourceHref(value: string): string | undefined {
  try {
    const url = new URL(value)
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : undefined
  } catch {
    return undefined
  }
}
```

## features/resources/components/resource-icon.tsx

```tsx
"use client"

import Image from "next/image"
import { GlobeIcon } from "lucide-react"
import { useState } from "react"

import { getResourceHref } from "../lib/resource-url"

export function ResourceIcon({ icon }: { icon?: string }) {
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const local = icon?.startsWith("/") && !icon.startsWith("//") && !icon.includes("\\")
  const src = local ? icon : icon ? getResourceHref(icon) : undefined

  return (
    <span className="relative flex size-12 shrink-0 items-center justify-center rounded-lg border border-line bg-muted text-muted-foreground" aria-hidden="true">
      {(!src || failed || !loaded) && <GlobeIcon className="size-6" />}
      {src && !failed && (
        <Image
          src={src}
          width={28}
          height={28}
          alt=""
          unoptimized
          className={"absolute size-7 object-contain " + (loaded ? "opacity-100" : "opacity-0")}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
    </span>
  )
}
```

## features/resources/components/resource-card.tsx

```tsx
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
```

## features/resources/components/resource-list.tsx

```tsx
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
        <p className="border-b border-line p-4 text-xs leading-6 text-muted-foreground">
          当前为功能示例资源，不代表站长的使用经历或真实推荐评价；正式内容后续替换。
        </p>
      )}
      <div className="space-y-3 border-b border-line p-4">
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
```

