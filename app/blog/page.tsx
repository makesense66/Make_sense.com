import type { Metadata } from "next"

import titleStyles from "@/components/page-title.module.css"

import { SectionPage } from "@/components/section-page"
import { PostListWithSearch } from "@/features/blog/components/post-list-with-search"
import { POSTS } from "@/features/blog/data/posts"

export const metadata: Metadata = {
  title: "技术笔记",
  description: "记录开发实践、技术知识与学习笔记。",
}

export default function BlogPage() {
  return (
    <SectionPage titleClassName={titleStyles.title} title="技术笔记" description="记录开发实践、技术知识与学习笔记。">
      <PostListWithSearch posts={POSTS} />
    </SectionPage>
  )
}
