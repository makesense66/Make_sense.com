import { Suspense } from "react"
import Link from "next/link"

import { USER } from "@/features/portfolio/data/user"
import { SOCIAL_LINKS } from "@/features/portfolio/data/social-links"
import { GithubIcon } from "@/features/portfolio/components/social-icons"
import { POSTS } from "@/features/blog/data/posts"

import { CommandMenu } from "./command-menu"
import { SiteNav } from "./site-nav"
import { ThemeToggle } from "./theme-toggle"

export function SiteHeader() {
  const githubHref = SOCIAL_LINKS.find((item) => item.icon === "github")?.href

  return (
    <header className="sticky top-0 z-50 w-full max-w-screen overflow-x-clip bg-background px-2">
      <div className="screen-line-top screen-line-bottom mx-auto flex h-14 w-full items-center gap-2 border-x border-border pr-2 pl-4 after:z-1 sm:gap-4 md:max-w-3xl">
        <Link href="/" aria-label={USER.displayName + "，返回首页"} className="min-w-0 rounded text-base font-medium tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30">
          <span className="block truncate">{USER.displayName}</span>
        </Link>
        <div className="flex-1" />
        <Suspense fallback={<div className="hidden h-8 w-24 md:block" aria-hidden />}>
          <SiteNav />
        </Suspense>
        <div className="flex shrink-0 items-center">
          <span className="mr-2 hidden h-5 w-px bg-line md:block" aria-hidden />
          <Suspense fallback={<div className="hidden size-8 md:block" aria-hidden />}>
            <CommandMenu posts={POSTS} />
          </Suspense>
          <span className="mx-2 hidden h-5 w-px bg-line md:block" aria-hidden />
          {githubHref && (
            <a href={githubHref} target="_blank" rel="noopener noreferrer" aria-label="访问 GitHub 主页" title="GitHub" className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30">
              <GithubIcon className="size-4.5" />
            </a>
          )}
          <span className="mx-2 h-5 w-px bg-line" aria-hidden />
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
