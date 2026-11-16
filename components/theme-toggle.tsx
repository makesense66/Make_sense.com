"use client"

import { useCallback, useEffect } from "react"
import { useTheme } from "next-themes"

import { DarkSideIcon } from "./nav-icons"

export function ThemeToggle() {
  const { resolvedTheme, systemTheme, setTheme } = useTheme()

  const switchTheme = useCallback(() => {
    const nextTheme = resolvedTheme === "dark" ? "light" : "dark"
    setTheme(nextTheme === systemTheme ? "system" : nextTheme)
  }, [resolvedTheme, systemTheme, setTheme])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest("input, textarea, select"))) return
      if (event.key.toLowerCase() === "d") {
        event.preventDefault()
        switchTheme()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [switchTheme])

  return (
    <button
      type="button"
      onClick={switchTheme}
      aria-label="切换浅色或深色主题"
      title="切换主题（D）"
      className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-foreground/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30"
    >
      <DarkSideIcon className="size-4.5" />
    </button>
  )
}
