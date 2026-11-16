import Link from "next/link"

import type { Post } from "../types/post"

export function PostItem({ post }: { post: Post }) {
  return (
    <article className="h-full">
      <Link
        href={`/blog/${post.slug}`}
        className="flex h-full flex-col gap-1 p-4 transition-colors hover:bg-accent-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30"
      >
        <h3 className="text-lg leading-snug font-medium text-balance">
          {post.title}
        </h3>
        <time dateTime={post.date} className="text-sm text-muted-foreground">
          {post.date}
        </time>
        <p className="text-sm leading-6 text-pretty text-muted-foreground">
          {post.summary}
        </p>
      </Link>
    </article>
  )
}
