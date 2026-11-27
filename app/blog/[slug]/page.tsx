import type { Metadata } from "next"
import { pageMetadata } from "@/lib/metadata"
import Link from "next/link"
import { notFound } from "next/navigation"

import { NoteContent } from "@/features/blog/components/note-content"
import { getPostBySlug, getPosts } from "@/features/blog/data/posts"

type BlogPostPageProps = {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  const params = getPosts().map(post => ({ slug: post.slug }))
  // Cache Components needs a validation param for an empty collection; this is not an article.
  return params.length ? params : [{ slug: "__empty__" }]
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params
  const post = getPostBySlug(slug)

  if (!post) {
    notFound()
  }
  return pageMetadata(post.title, post.summary, "/blog/" + encodeURIComponent(post.slug), post.date)
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params
  const post = getPostBySlug(slug)

  if (!post) {
    notFound()
  }

  return (
    <main className="w-full overflow-x-clip px-2">
      <article className="mx-auto min-h-screen w-full border-x border-border md:max-w-3xl">
        <nav className="screen-line-bottom isolate p-4 after:z-1" aria-label="文章导航">
          <Link
            href="/blog"
            className="rounded text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30"
          >
            ← 返回技术笔记
          </Link>
        </nav>

        <header className="space-y-3 p-4 sm:p-6">
          <h1 className="font-heading text-3xl leading-tight font-medium tracking-tight text-balance sm:text-4xl">
            {post.title}
          </h1>
          <time dateTime={post.date} className="block font-mono text-xs text-muted-foreground">
            {post.date}
          </time>
          <p className="text-sm leading-7 text-muted-foreground">{post.summary}</p>
          {post.tags.length > 0 && <ul aria-label="文章标签" className="flex flex-wrap gap-2 text-xs text-muted-foreground">{post.tags.map(tag => <li key={tag} className="rounded border border-line px-2 py-1">{tag}</li>)}</ul>}
        </header>

        <div className="screen-line-top isolate p-4 before:z-1 sm:p-6">
          <NoteContent content={post.content} />
        </div>
      </article>
    </main>
  )
}
