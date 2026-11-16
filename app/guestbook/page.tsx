import type { Metadata } from "next"

import { SectionPage } from "@/components/section-page"

export const metadata: Metadata = {
  title: "留言板",
  description: "留下问候、想法，或者聊聊这个博客。",
}

export default function GuestbookPage() {
  return (
    <SectionPage title="留言板" description="留下问候、想法，或者聊聊这个博客。">
      <p className="p-8 text-center text-sm text-muted-foreground">留言功能准备中。</p>
    </SectionPage>
  )
}
