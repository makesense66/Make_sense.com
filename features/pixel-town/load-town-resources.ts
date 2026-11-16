"use client"

const importPhaser = () => import("phaser")
let pendingPhaser: ReturnType<typeof importPhaser> | undefined

export function loadPhaser() {
  pendingPhaser ??= importPhaser().catch((error) => {
    pendingPhaser = undefined
    throw error
  })
  return pendingPhaser
}

export function townAsset(source: string) {
  return source.startsWith("/pixel-town/optimized/")
    ? source
    : source
        .replace("/pixel-town/", "/pixel-town/optimized/")
        .replace(/\.png$/, ".webp")
}
