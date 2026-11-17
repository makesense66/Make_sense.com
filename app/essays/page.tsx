import type { Metadata } from "next"

import { SectionPage } from "@/components/section-page"
import { EssayList } from "@/features/essays/components/essay-list"
import { ESSAYS } from "@/features/essays/data/essays"

export const metadata: Metadata = {
  title: "随笔",
  description: "记录日常、想法和学习之外的片段。",
}

export default function EssaysPage() {
  return (
    <SectionPage title="随笔" description="记录日常、想法和学习之外的片段。">
      <EssayList essays={ESSAYS} />
    </SectionPage>
  )
}
