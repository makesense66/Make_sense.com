import "server-only"
import type { Metadata } from "next"
import { getSiteUrl } from "./site-url.mjs"

export const SITE_TITLE = "有道狸——AI Full Stack"
export const SITE_DESCRIPTION = "我是有道狸（有道理），就读于电子科大的29届本科生，目前的方向是AI全栈"

export function pageMetadata(title: string, description: string, path: string, date?: string): Metadata {
  const base = getSiteUrl()
  const url = base ? new URL(path, base) : undefined
  return {
    title,
    description,
    ...(url ? { alternates: { canonical: url } } : {}),
    openGraph: {
      title,
      description,
      siteName: "有道狸",
      locale: "zh_CN",
      type: date ? "article" : "website",
      ...(url ? { url } : {}),
      ...(date ? { publishedTime: date + "T00:00:00Z" } : {}),
    },
    twitter: { card: "summary", title, description },
  }
}
