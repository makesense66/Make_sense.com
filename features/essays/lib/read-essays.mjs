import { parseMarkdown, readMarkdownFiles } from "../../content/markdown.mjs"

/** @returns {import('../types/essay').Essay} */
export function parseEssay(source, slug) {
  const { metadata, ...essay } = parseMarkdown(source, slug, "essay")
  if (metadata.coverImage !== undefined && typeof metadata.coverImage !== "string") throw new Error(`Invalid essay coverImage: ${slug}.md`)
  const coverImage = metadata.coverImage?.trim()
  if (coverImage) {
    const url = new URL(coverImage, "https://local.invalid")
    if (!coverImage.startsWith("/images/essays/") || url.origin !== "https://local.invalid" || !url.pathname.startsWith("/images/essays/") || coverImage.includes("\\")) throw new Error(`Essay coverImage must be under /images/essays/: ${slug}.md`)
  }
  return { ...essay, ...(coverImage ? { coverImage } : {}) }
}

/** @returns {import('../types/essay').Essay[]} */
export function readEssays(directory) {
  return readMarkdownFiles(directory, parseEssay, "essay")
}
