import type { Metadata } from "next"

import titleStyles from "@/components/page-title.module.css"

import Link from "next/link"

import styles from "@/features/essays/components/macrame-wall.module.css"
import { EssayList } from "@/features/essays/components/essay-list"
import { ESSAYS } from "@/features/essays/data/essays"

export const metadata: Metadata = {
  title: "随笔",
  description: "记录日常、想法和学习之外的片段。",
}

export default function EssaysPage() {
  return (
    <main className={styles.page}>
      <header className={styles.intro}>
        <nav aria-label="页面导航">
          <Link href="/" className="rounded text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30">← 返回首页</Link>
        </nav>
        <h1 className={`${titleStyles.title} text-3xl leading-9 tracking-tight`}>随笔</h1>
        <p className="text-base leading-7 text-muted-foreground">记录日常、想法和学习之外的片段。</p>
      </header>
      <EssayList essays={ESSAYS} />
    </main>
  )
}
