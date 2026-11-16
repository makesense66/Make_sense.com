import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { PostContent } from "@/features/blog/components/post-content"
import { getPostBySlug, POSTS } from "@/features/blog/data/posts"

type BlogPostPageProps = {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return POSTS.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params
  const post = getPostBySlug(slug)

  if (!post) {
    notFound()
  }
  return {
    title: post.title,
    description: post.summary,
  }
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params
  const post = getPostBySlug(slug)

  if (!post) {
    notFound()
  }

  return (
    <main className="w-full px-2">
      <article className="mx-auto min-h-screen w-full border-x border-border md:max-w-3xl">
        <nav className="border-b border-line p-4" aria-label="文章导航">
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
        </header>

        <div className="border-t border-line p-4 sm:p-6">
          <PostContent content={post.content} />
        </div>
      </article>
    </main>
  )
}
