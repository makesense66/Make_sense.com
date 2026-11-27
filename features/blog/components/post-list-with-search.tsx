"use client"

import { useState } from "react"

import { filterPosts } from "../lib/filter-posts"
import type { Post } from "../types/post"
import { PostList } from "./post-list"
import { PostSearchInput } from "./post-search-input"

export function PostListWithSearch({ posts }: { posts: Post[] }) {
  const [query, setQuery] = useState("")
  const filteredPosts = filterPosts(posts, query)

  return (
    <section aria-label="文章搜索">
      <div className="screen-line-bottom isolate space-y-3 p-4 after:z-1">
        <PostSearchInput query={query} onQueryChange={setQuery} />
        <p role="status" className="text-xs text-muted-foreground">
          共找到 {filteredPosts.length} 篇文章
        </p>
      </div>
      <PostList posts={filteredPosts} />
    </section>
  )
}
