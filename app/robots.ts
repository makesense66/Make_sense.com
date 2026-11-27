import type { MetadataRoute } from "next"
import { RESOURCES_ENABLED } from "@/lib/navigation"
import { getSiteUrl } from "@/lib/site-url.mjs"

export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl()
  if (!base) return { rules: { userAgent: "*", disallow: "/" } }
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", ...(!RESOURCES_ENABLED ? ["/resources"] : [])],
    },
    sitemap: new URL("/sitemap.xml", base).href,
  }
}
