# 随笔功能实际改动与关键文件完整内容

列表页已被 Git 跟踪，changes.diff 使用 git diff HEAD 生成该页差异；另外七个新增文件未跟踪，使用实际 git diff --no-index /dev/null 生成完整新增内容。以下提供全部八个文件内容。

## 数据与约束

现无真实随笔内容，提供三篇功能测试数据并在卡片、列表和详情标注。date 使用 YYYY-MM-DD，slug 应唯一；唯一封面字段为 coverImage，可省略。通过 key 在封面地址变化时重置失败状态。未配置任何新域名或图片处理服务。

## app/essays/page.tsx

```tsx
import type { Metadata } from "next"

import { SectionPage } from "@/components/section-page"
import { EssayList } from "@/features/essays/components/essay-list"
import { ESSAYS } from "@/features/essays/data/essays"

export const metadata: Metadata = {
  title: "随笔",
  description: "记录日常、想法和学习之外的片段。",
}

export default function EssaysPage() {
  return (
    <SectionPage title="随笔" description="记录日常、想法和学习之外的片段。">
      <EssayList essays={ESSAYS} />
    </SectionPage>
  )
}
```

## features/essays/types/essay.ts

```tsx
import type { Post } from "@/features/blog/types/post"

export type Essay = Post & {
  coverImage?: string
  isTestData?: boolean
}
```

## features/essays/data/essays.ts

```tsx
import type { Essay } from "../types/essay"

// 功能测试数据，不代表作者真实经历；正式发布时替换并移除 isTestData。
// date 统一使用 YYYY-MM-DD，coverImage 为可选封面地址。
export const ESSAYS: Essay[] = [
  {
    slug: "test-a-small-observation",
    title: "【测试随笔】记录一个小观察",
    date: "2026-11-08",
    summary: "用于检查随笔标题、日期、摘要和详情是否对应的测试内容。",
    isTestData: true,
    content: `本篇是功能测试随笔，不是作者的真实生活记录。

## 从一个小观察开始

随笔可以记录一个问题、一段阅读感受，或一个尚未形成结论的想法。

这段正文用于验证卡片进入详情后，标题、日期和内容保持一致。`,
  },
  {
    slug: "test-first-note",
    title: "【测试随笔】第一条记录",
    date: "2026-11-01",
    summary: "发布日期最早的测试随笔，用于验证时间正序和无封面占位。",
    isTestData: true,
    content: `本篇是最早发布日期的功能测试数据，不代表真实经历。

## 留下记录

这里可以放一段简短的思考。没有封面时，列表仍应显示纯色区域和完整文字。

切换到时间正序时，这篇随笔应该排在最前面。`,
  },
  {
    slug: "test-a-weekly-pause",
    title: "【测试随笔】留一点停顿",
    date: "2026-11-15",
    summary: "发布日期最新的测试随笔，复用现有小镇预览作为测试封面。",
    coverImage: "/pixel-town/preview-day.webp",
    isTestData: true,
    content: `本篇是功能测试数据，封面复用站内已有图片，不代表真实生活记录。

## 留一点停顿

这里用来演示随笔的基础阅读布局，包含标题、段落和列表：

- 记录一个想法。
- 整理一段观察。
- 保留下一次继续思考的空间。

默认按时间倒序排列时，这篇应该排在最前面。`,
  },
]

export function getEssayBySlug(slug: string) {
  return ESSAYS.find((essay) => essay.slug === slug)
}
```

## features/essays/components/essay-cover.tsx

```tsx
"use client"

import Image from "next/image"
import { useState } from "react"

export function EssayCover({ coverImage }: { coverImage?: string }) {
  const [failed, setFailed] = useState(false)

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-muted" aria-hidden="true">
      {coverImage && !failed && (
        <Image
          src={coverImage}
          alt=""
          fill
          unoptimized
          sizes="(min-width: 640px) 384px, 100vw"
          className="object-cover"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  )
}
```

## features/essays/components/essay-card.tsx

```tsx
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
```

## features/essays/components/essay-list.tsx

```tsx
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
```

## app/essays/[slug]/page.tsx

```tsx
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { PostContent } from "@/features/blog/components/post-content"
import { ESSAYS, getEssayBySlug } from "@/features/essays/data/essays"

type EssayPageProps = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  const params = ESSAYS.map((essay) => ({ slug: essay.slug }))
  // Cache Components requires a validation param even when there are no essays.
  return params.length > 0 ? params : [{ slug: "__empty__" }]
}

export async function generateMetadata({ params }: EssayPageProps): Promise<Metadata> {
  const { slug } = await params
  const essay = getEssayBySlug(slug)
  if (!essay) notFound()
  return { title: essay.title, description: essay.summary }
}

export default async function EssayPage({ params }: EssayPageProps) {
  const { slug } = await params
  const essay = getEssayBySlug(slug)
  if (!essay) notFound()

  return (
    <main className="w-full px-2">
      <article className="mx-auto min-h-screen w-full border-x border-border md:max-w-3xl">
        <nav className="border-b border-line p-4" aria-label="随笔导航">
          <Link href="/essays" className="rounded text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30">← 返回随笔</Link>
        </nav>
        <header className="space-y-3 p-4 sm:p-6">
          {essay.isTestData && <p className="text-xs text-muted-foreground">功能测试数据，不代表作者真实经历。</p>}
          <h1 className="font-heading text-3xl leading-tight font-medium tracking-tight break-words text-balance sm:text-4xl">{essay.title}</h1>
          <time dateTime={essay.date} className="block font-mono text-xs text-muted-foreground">{essay.date}</time>
          <p className="text-sm leading-7 text-muted-foreground">{essay.summary}</p>
        </header>
        <div className="border-t border-line p-4 sm:p-6"><PostContent content={essay.content} /></div>
      </article>
    </main>
  )
}
```

## app/essays/[slug]/not-found.tsx

```tsx
import Link from "next/link"

import { SectionPage } from "@/components/section-page"

export default function EssayNotFound() {
  return (
    <SectionPage title="随笔不存在" description="这篇随笔可能尚未发布，或链接已经失效。">
      <div className="p-6">
        <Link href="/essays" className="text-sm underline underline-offset-4">返回随笔列表</Link>
      </div>
    </SectionPage>
  )
}
```

