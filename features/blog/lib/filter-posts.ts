import type { Post } from "../types/post"

export function filterPosts(posts: Post[], query: string): Post[] {
  return posts.filter((post)=>{
    const titleLower = post.title.toLowerCase();
    const sumLower = post.summary.toLowerCase();
    const searchLower = query.toLowerCase();
    return titleLower.includes(searchLower) || sumLower.includes(searchLower);
  })
}

