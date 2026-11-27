import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { RESOURCES_ENABLED } from "@/lib/navigation"

import { SectionPage } from "@/components/section-page"
import { ResourceList } from "@/features/resources/components/resource-list"
import { RESOURCES } from "@/features/resources/data/resources"

export const metadata: Metadata = {
  title: "资源推荐",
  description: "精选开发工具、AI 工具、学习资源与设计灵感。",
}

export default function ResourcesPage() {
  if (!RESOURCES_ENABLED) notFound()

  return (
    <SectionPage title="工具/资源推荐" headline="Tools, resources, and ideas worth keeping close." description="精选开发工具、AI 工具、学习资源与设计灵感。">
      <ResourceList resources={RESOURCES} />
    </SectionPage>
  )
}
