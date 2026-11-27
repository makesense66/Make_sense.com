import "server-only"
import { join } from "node:path"
import { readEssays } from "../lib/read-essays.mjs"

export function getEssays() {
  return readEssays(join(process.cwd(), "content/essays"))
}

export function getEssayBySlug(slug: string) {
  return getEssays().find(essay => essay.slug === slug)
}
