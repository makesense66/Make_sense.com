import fs from "node:fs"
import test from "node:test"
import assert from "node:assert/strict"
import ts from "typescript"
import { getSiteUrl } from "../lib/site-url.mjs"
import { readPosts } from "../features/blog/lib/read-posts.mjs"

function load(file, imports = {}) {
  const output = { exports: {} }
  const code = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText
  new Function("require", "module", "exports", code)(name => {
    if (!(name in imports)) throw new Error("Unexpected test import: " + name)
    return imports[name]
  }, output, output.exports)
  return output.exports
}
function withOrigin(value, body) {
  const previous = process.env.SITE_URL
  if (value === undefined) delete process.env.SITE_URL
  else process.env.SITE_URL = value
  try { return body() } finally {
    if (previous === undefined) delete process.env.SITE_URL
    else process.env.SITE_URL = previous
  }
}

test("public origin is explicit, validated and never falls back to a guessed domain", () => {
  assert.equal(getSiteUrl({}), undefined)
  assert.equal(getSiteUrl({ SITE_URL: " " }), undefined)
  assert.equal(getSiteUrl({ SITE_URL: "https://example.test" }).origin, "https://example.test")
  assert.equal(getSiteUrl({ SITE_URL: "http://127.0.0.1:3000" }).origin, "http://127.0.0.1:3000")
  for (const value of ["https://user:password@example.test", "https://example.test/blog", "https://example.test?x=1", "https://example.test#fragment", "http://example.test", "javascript:alert(1)"]) {
    assert.throws(() => getSiteUrl({ SITE_URL: value }), error => !error.message.includes(value))
  }
})

test("sitemap follows enabled navigation and real Markdown; robots excludes hidden/API routes", () => {
  const nav = load("lib/navigation.ts")
  const sitemap = load("app/sitemap.ts", {
    "@/lib/site-url.mjs": { getSiteUrl },
    "@/lib/navigation": nav,
    "@/features/blog/data/posts": { getPosts: () => readPosts("content/blog") },
    "@/features/essays/data/essays": { getEssays: () => [] },
  }).default
  const robots = load("app/robots.ts", { "@/lib/site-url.mjs": { getSiteUrl }, "@/lib/navigation": nav }).default
  withOrigin("https://example.test", () => {
    const urls = sitemap().map(entry => entry.url)
    assert.deepEqual(urls.slice(0, 4), ["https://example.test/", "https://example.test/blog", "https://example.test/essays", "https://example.test/guestbook"])
    assert.ok(urls.includes("https://example.test/blog/xss-basics"))
    assert.ok(urls.every(url => !url.includes("/resources") && !url.includes("/api/") && !url.includes("__empty__")))
    assert.deepEqual(robots().rules.disallow, ["/api/", "/resources"])
  })
  withOrigin(undefined, () => {
    assert.deepEqual(sitemap(), [])
    assert.deepEqual(robots(), { rules: { userAgent: "*", disallow: "/" } })
  })
})

test("article canonical and sharing metadata use its own title, summary, date and URL", () => {
  const { pageMetadata } = load("lib/metadata.ts", { "server-only": {}, "./site-url.mjs": { getSiteUrl } })
  withOrigin("https://example.test", () => {
    const value = pageMetadata("Article", "Summary", "/blog/article", "2026-10-28")
    assert.equal(value.title, "Article")
    assert.equal(value.alternates.canonical.href, "https://example.test/blog/article")
    assert.equal(value.openGraph.type, "article")
    assert.equal(value.openGraph.publishedTime, "2026-10-28T00:00:00Z")
    assert.equal(value.twitter.description, "Summary")
  })
  withOrigin(undefined, () => assert.equal(pageMetadata("Title", "Summary", "/").alternates, undefined))
})

