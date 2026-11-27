import { parseMarkdown, readMarkdownFiles } from "../../content/markdown.mjs"

/** @returns {import('../types/post').Post} */
export function parsePost(source, slug) {
  const { metadata, ...post } = parseMarkdown(source, slug, "blog")
  if (metadata.tags !== undefined && (!Array.isArray(metadata.tags) || metadata.tags.some(tag => typeof tag !== "string" || !tag.trim()))) throw new Error(`Invalid blog tags: ${slug}.md`)
  return { ...post, tags: [...new Set((metadata.tags ?? []).map(tag => tag.trim()))] }
}

/** @returns {import('../types/post').Post[]} */
export function readPosts(directory) {
  return readMarkdownFiles(directory, parsePost, "blog")
}
