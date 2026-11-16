"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { isNavActive, NAV_ITEMS } from "@/lib/navigation"

export function SiteNav() {
  const pathname = usePathname()

  return (
    <nav aria-label="主导航" className="hidden shrink-0 items-center gap-4 md:flex">
      {NAV_ITEMS.map((item) => {
        const isActive = isNavActive(pathname, item.href)

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className="whitespace-nowrap rounded-sm text-sm font-medium tracking-wide text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 aria-[current=page]:text-foreground"
          >
            {item.title}
          </Link>
        )
      })}
    </nav>
  )
}