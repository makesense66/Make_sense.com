import type { MetadataRoute } from "next"
import { getPosts } from "@/features/blog/data/posts"
import { getEssays } from "@/features/essays/data/essays"
import { NAV_ITEMS } from "@/lib/navigation"
import { getSiteUrl } from "@/lib/site-url.mjs"

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl()
  if (!base) return []
  return [
    ...["/", ...NAV_ITEMS.map(item => item.href)].map(path => ({ url: new URL(path, base).href })),
    ...getPosts().map(post => ({
      url: new URL("/blog/" + encodeURIComponent(post.slug), base).href,
      lastModified: new Date(post.date + "T00:00:00Z"),
    })),
    ...getEssays().map(essay => ({
      url: new URL("/essays/" + encodeURIComponent(essay.slug), base).href,
      lastModified: new Date(essay.date + "T00:00:00Z"),
    })),
  ]
}
