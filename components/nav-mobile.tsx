"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Popover } from "@base-ui/react/popover"

import { isNavActive, NAV_ITEMS } from "@/lib/navigation"

export function NavMobile() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)")
    function closeOnDesktop(event: MediaQueryListEvent) {
      if (event.matches) setOpen(false)
    }
    media.addEventListener("change", closeOnDesktop)
    return () => media.removeEventListener("change", closeOnDesktop)
  }, [])

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label="打开导航菜单"
        className="group flex size-9 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg hover:bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30"
      >
        <span className="h-0.5 w-4 rounded-full bg-current transition-transform duration-150 group-data-popup-open:translate-y-0.75 group-data-popup-open:rotate-45 motion-reduce:transition-none" />
        <span className="h-0.5 w-4 rounded-full bg-current transition-transform duration-150 group-data-popup-open:-translate-y-0.75 group-data-popup-open:-rotate-45 motion-reduce:transition-none" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="top" align="end" sideOffset={12} className="z-[90]">
          <Popover.Popup className="w-48 origin-bottom-right rounded-xl border border-line bg-background p-1 shadow-lg outline-none transition-[opacity,transform] duration-150 data-[starting-style]:translate-y-1 data-[starting-style]:opacity-0 data-[ending-style]:translate-y-1 data-[ending-style]:opacity-0 motion-reduce:transition-none">
            <Popover.Title className="sr-only">导航菜单</Popover.Title>
            <nav aria-label="手机导航" className="flex flex-col">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isNavActive(pathname, item.href) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-foreground/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 aria-[current=page]:bg-foreground/5 aria-[current=page]:text-foreground"
                >
                  {item.title}
                </Link>
              ))}
            </nav>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
