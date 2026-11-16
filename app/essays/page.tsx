import type { Metadata } from "next"

import { SectionPage } from "@/components/section-page"

export const metadata: Metadata = {
  title: "随笔",
  description: "记录日常、想法和学习之外的片段。",
}

export default function EssaysPage() {
  return (
    <SectionPage title="随笔" description="记录日常、想法和学习之外的片段。">
      <p className="p-8 text-center text-sm text-muted-foreground">还没有发布随笔。</p>
    </SectionPage>
  )
}
