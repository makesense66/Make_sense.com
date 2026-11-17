import Link from "next/link"

import { SectionPage } from "@/components/section-page"

export default function EssayNotFound() {
  return (
    <SectionPage title="随笔不存在" description="这篇随笔可能尚未发布，或链接已经失效。">
      <div className="p-6">
        <Link href="/essays" className="text-sm underline underline-offset-4">返回随笔列表</Link>
      </div>
    </SectionPage>
  )
}
