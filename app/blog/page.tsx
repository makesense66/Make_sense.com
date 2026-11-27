import { pageMetadata } from "@/lib/metadata"

import { SectionPage } from "@/components/section-page"
import { PostListWithSearch } from "@/features/blog/components/post-list-with-search"
import { getPosts } from "@/features/blog/data/posts"

export const metadata = pageMetadata("技术笔记", "记录开发实践、技术知识与学习笔记。", "/blog")

export default function BlogPage() {
  return (
    <SectionPage title="技术笔记" headline="Stories, milestones, and things I learn along the way." description="记录开发实践、技术知识与学习笔记。">
      <PostListWithSearch posts={getPosts()} />
    </SectionPage>
  )
}
