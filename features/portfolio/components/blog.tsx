import Link from "next/link"

import { PostItem } from "@/features/blog/components/post-item"
import { POSTS } from "@/features/blog/data/posts"

import { Panel, PanelHeader, PanelTitle } from "./panel"

export function Blog() {
  return (
    <Panel id="blog" className="mt-8" aria-labelledby="blog-title">
      <PanelHeader>
        <PanelTitle id="blog-title">
          技术笔记
          <span className="ml-2 font-mono text-sm font-normal text-muted-foreground">
            ({POSTS.length})
          </span>
        </PanelTitle>
      </PanelHeader>

      <ul className="grid gap-4 py-4 sm:grid-cols-2">
        {POSTS.map((post) => (
          <li key={post.slug} className="border-y border-line sm:odd:border-r">
            <PostItem post={post} />
          </li>
        ))}
      </ul>
      <div className="flex justify-center border-t border-line p-4">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-secondary px-3 py-1.5 text-sm transition-colors hover:bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30"
        >
          全部技术笔记 <span aria-hidden>→</span>
        </Link>
      </div>
    </Panel>
  )
}
