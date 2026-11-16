import type { Post } from "../types/post"
import { PostItem } from "./post-item"

export function PostList({ posts }: { posts: Post[] }) {
  return (
    <div>
      <h2 className="sr-only">文章列表</h2>
      {posts.length > 0 ? (
        <ul id="post-results" className="grid gap-4 py-4 sm:grid-cols-2">
          {posts.map((post) => (
            <li key={post.slug} className="border-y border-line sm:odd:border-r">
              <PostItem post={post} />
            </li>
          ))}
        </ul>
      ) : (
        <p id="post-results" className="p-8 text-center text-sm text-muted-foreground">
          没有找到文章
        </p>
      )}
    </div>
  )
}
