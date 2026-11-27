import { pageMetadata } from "@/lib/metadata"

import styles from "@/features/essays/components/macrame-wall.module.css"
import { EssayList } from "@/features/essays/components/essay-list"
import { getEssays } from "@/features/essays/data/essays"

export const metadata = pageMetadata("随笔", "记录日常、想法和学习之外的片段。", "/essays")

export default function EssaysPage() {
  return (
    <main className={`${styles.page} overflow-x-clip`}>
      <header className={`${styles.intro} screen-line-bottom isolate after:z-1`}>
        <p className="mb-2 font-mono text-sm text-muted-foreground">随笔</p>
        <h1 className="max-w-3xl font-heading text-3xl leading-tight font-medium tracking-tight text-balance sm:text-4xl">Small moments, wandering thoughts, and notes from everyday life.</h1>
      </header>
      <EssayList essays={getEssays()} />
    </main>
  )
}
