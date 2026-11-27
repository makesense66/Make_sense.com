import "server-only"
import { join } from "node:path"
import { readPosts } from "../lib/read-posts.mjs"

export function getPosts() {
  return readPosts(join(process.cwd(), "content/blog"))
}

// Compatibility for the existing server-rendered homepage and navigation.
export const POSTS = getPosts()

export function getPostBySlug(slug: string) {
  return getPosts().find(post => post.slug === slug)
}
