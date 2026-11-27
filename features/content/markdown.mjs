import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { parse } from "yaml"

export function parseMarkdown(source, slug, kind = "content") {
  const fail = () => { throw new Error(`Invalid ${kind} Markdown metadata: ${slug}.md (require title, YYYY-MM-DD date and summary)`) }
  const text = source.replace(/^\uFEFF/, "")
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
  if (!match) return fail()
  let metadata
  try { metadata = parse(match[1], { maxAliasCount: 10, uniqueKeys: true }) } catch { return fail() }
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) return fail()
  for (const key of ["title", "date", "summary"]) if (typeof metadata[key] !== "string" || !metadata[key].trim()) return fail()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(metadata.date) || !Number.isFinite(Date.parse(metadata.date)) || new Date(metadata.date).toISOString().slice(0, 10) !== metadata.date) return fail()
  return { slug, title: metadata.title.trim(), date: metadata.date, summary: metadata.summary.trim(), content: text.slice(match[0].length).replace(/^(?:\r?\n)+|(?:\r?\n)+$/g, ""), metadata }
}

export function readMarkdownFiles(directory, parseEntry, kind = "content") {
  let entries
  try { entries = readdirSync(directory, { withFileTypes: true }) } catch (error) {
    if (error.code === "ENOENT") return []
    throw error
  }
  return entries.filter(entry => entry.isFile() && entry.name.endsWith(".md") && !entry.name.startsWith(".")).map(entry => {
    const slug = entry.name.slice(0, -3)
    if (!/^[\p{L}\p{N}][\p{L}\p{N}_-]*$/u.test(slug)) throw new Error(`Invalid ${kind} filename: ${entry.name}`)
    return parseEntry(readFileSync(join(directory, entry.name), "utf8"), slug)
  }).sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
}
