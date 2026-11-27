import type { Metadata } from "next"
import { pageMetadata } from "@/lib/metadata"
import Link from "next/link"
import { notFound } from "next/navigation"

import { NoteContent } from "@/features/blog/components/note-content"
import { getEssays, getEssayBySlug } from "@/features/essays/data/essays"

type EssayPageProps = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  const params = getEssays().map((essay) => ({ slug: essay.slug }))
  // Cache Components requires a validation param even when there are no essays.
  return params.length > 0 ? params : [{ slug: "__empty__" }]
}

export async function generateMetadata({ params }: EssayPageProps): Promise<Metadata> {
  const { slug } = await params
  const essay = getEssayBySlug(slug)
  if (!essay) notFound()
  return pageMetadata(essay.title, essay.summary, "/essays/" + encodeURIComponent(essay.slug), essay.date)
}

export default async function EssayPage({ params }: EssayPageProps) {
  const { slug } = await params
  const essay = getEssayBySlug(slug)
  if (!essay) notFound()

  return (
    <main className="w-full overflow-x-clip px-2">
      <article className="mx-auto min-h-screen w-full border-x border-border md:max-w-3xl">
        <nav className="screen-line-bottom isolate p-4 after:z-1" aria-label="随笔导航">
          <Link href="/essays" className="rounded text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30">← 返回随笔</Link>
        </nav>
        <header className="space-y-3 p-4 sm:p-6">
          <h1 className="font-heading text-3xl leading-tight font-medium tracking-tight break-words text-balance sm:text-4xl">{essay.title}</h1>
          <time dateTime={essay.date} className="block font-mono text-xs text-muted-foreground">{essay.date}</time>
          <p className="text-sm leading-7 text-muted-foreground">{essay.summary}</p>
        </header>
        <div className="screen-line-top isolate p-4 before:z-1 sm:p-6"><NoteContent content={essay.content} emptyMessage="这篇随笔暂无正文。" /></div>
      </article>
    </main>
  )
}
