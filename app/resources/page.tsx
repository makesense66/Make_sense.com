import type { Metadata } from "next"

import { SectionPage } from "@/components/section-page"

export const metadata: Metadata = {
  title: "工具/资源推荐",
  description: "分享使用过的工具、学习资料和实用网站。",
}

export default function ResourcesPage() {
  return (
    <SectionPage title="工具/资源推荐" description="分享使用过的工具、学习资料和实用网站。">
      <p className="p-8 text-center text-sm text-muted-foreground">推荐内容整理中。</p>
    </SectionPage>
  )
}
