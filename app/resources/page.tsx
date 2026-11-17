import type { Metadata } from "next"

import titleStyles from "@/components/page-title.module.css"

import { SectionPage } from "@/components/section-page"
import { ResourceList } from "@/features/resources/components/resource-list"
import { RESOURCES } from "@/features/resources/data/resources"

export const metadata: Metadata = {
  title: "资源推荐",
  description: "精选开发工具、AI 工具、学习资源与设计灵感。",
}

export default function ResourcesPage() {
  return (
    <SectionPage titleClassName={titleStyles.title} title="资源推荐" description="精选开发工具、AI 工具、学习资源与设计灵感。">
      <ResourceList resources={RESOURCES} />
    </SectionPage>
  )
}
