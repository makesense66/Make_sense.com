"use client"

import { useEffect, useState } from "react"
import { useTheme } from "next-themes"

export type ResolvedTheme = "light" | "dark"

// next-themes remains the sole owner of the resolved color preference.
export function useTownTheme() {
  const { resolvedTheme } = useTheme()
  const [motion, setMotion] = useState<boolean | null>(null)

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setMotion(query.matches)
    sync()
    query.addEventListener("change", sync)
    return () => query.removeEventListener("change", sync)
  }, [])

  return {
    ready: motion !== null && resolvedTheme !== undefined,
    resolvedTheme: (resolvedTheme === "dark"
      ? "dark"
      : "light") as ResolvedTheme,
    reducedMotion: motion ?? false,
  }
}
