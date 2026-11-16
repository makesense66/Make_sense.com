"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { BookOpenIcon, FileTextIcon, MessageSquareIcon, WrenchIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import type { Post } from "@/features/blog/types/post"
import { filterPosts } from "@/features/blog/lib/filter-posts"
import { NAV_ITEMS } from "@/lib/navigation"

import { SearchIcon } from "./nav-icons"
import { NavMobile } from "./nav-mobile"

const PAGE_ICONS = {
  "/blog": BookOpenIcon,
  "/essays": FileTextIcon,
  "/resources": WrenchIcon,
  "/guestbook": MessageSquareIcon,
}

export function CommandMenu({ posts }: { posts: Post[] }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const router = useRouter()
  const matchedPosts = filterPosts(posts, query)
  const matchedPages = NAV_ITEMS.filter((item) => item.title.toLowerCase().includes(query.toLowerCase()))

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (!nextOpen) setQuery("")
  }

  function openPage(href: string) {
    handleOpenChange(false)
    router.push(href)
  }

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && !event.repeat && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen((previous) => !previous)
        setQuery("")
      }
    }
    window.addEventListener("keydown", handleShortcut)
    return () => window.removeEventListener("keydown", handleShortcut)
  }, [])

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setOpen(true)}
        aria-label="搜索导航与文章，Ctrl 加 K"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-keyshortcuts="Control+k Meta+k"
        title="搜索（Ctrl/⌘ K）"
        className="hidden h-8 cursor-pointer gap-2 px-2 text-muted-foreground hover:text-foreground md:inline-flex"
      >
        <SearchIcon className="size-4" />
        <KbdGroup aria-hidden>
          <Kbd>Ctrl</Kbd>
          <span className="text-[10px]">+</span>
          <Kbd>K</Kbd>
        </KbdGroup>
      </Button>

      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 h-20 bg-linear-to-t from-background to-transparent md:hidden" aria-hidden />
      <div data-slot="mobile-bottom-nav" className="fixed bottom-[calc(0.5rem+env(safe-area-inset-bottom,0px))] left-1/2 z-50 flex w-fit -translate-x-1/2 items-center gap-1 rounded-xl border border-line bg-background p-1 pl-3 shadow-md ring-1 ring-foreground/5 md:hidden">
        <Button
          variant="ghost"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={open}
          className="h-9 cursor-pointer gap-2 px-0 pr-2 text-sm text-muted-foreground hover:bg-transparent hover:text-foreground"
        >
          <SearchIcon className="size-4" />搜索
        </Button>
        <span className="mx-1 h-6 w-px bg-line" aria-hidden />
        <NavMobile />
      </div>

      <CommandDialog
        open={open}
        onOpenChange={handleOpenChange}
        title="搜索导航与文章"
        description="输入标题或摘要关键词，使用方向键选择，回车打开，Esc 关闭。"
        className="sm:max-w-lg"
      >
        <Command shouldFilter={false} loop>
          <CommandInput
            value={query}
            onValueChange={setQuery}
            placeholder="搜索页面、文章…"
            aria-label="搜索标题或摘要"
          />
          <CommandList>
            <CommandEmpty>没有找到结果。</CommandEmpty>
            {matchedPages.length > 0 && (
              <CommandGroup heading="页面">
                {matchedPages.map((item) => {
                  const Icon = PAGE_ICONS[item.href]
                  return (
                  <CommandItem
                    key={item.href}
                    value={"page:" + item.href}
                    onSelect={() => openPage(item.href)}
                    className="cursor-pointer"
                  >
                    <Icon />
                    <span>{item.title}</span>
                    <CommandShortcut>↵</CommandShortcut>
                  </CommandItem>
                  )
                })}
              </CommandGroup>
            )}
            {matchedPages.length > 0 && matchedPosts.length > 0 && <CommandSeparator />}
            {matchedPosts.length > 0 && (
              <CommandGroup heading="技术笔记">
                {matchedPosts.map((post) => (
                  <CommandItem
                    key={post.slug}
                    value={"post:" + post.slug}
                    onSelect={() => openPage("/blog/" + post.slug)}
                    className="cursor-pointer items-start"
                  >
                    <FileTextIcon className="mt-0.5" />
                    <span className="min-w-0 flex-1">
                      <span className="block">{post.title}</span>
                      <span className="mt-0.5 line-clamp-1 block text-xs text-muted-foreground">{post.summary}</span>
                    </span>
                    <CommandShortcut>↵</CommandShortcut>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  )
}
