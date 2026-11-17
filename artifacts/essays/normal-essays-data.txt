import type { Essay } from "../types/essay"

// 功能测试数据，不代表作者真实经历；正式发布时替换并移除 isTestData。
// date 统一使用 YYYY-MM-DD，coverImage 为可选封面地址。
export const ESSAYS: Essay[] = [
  {
    slug: "test-a-small-observation",
    title: "【测试随笔】记录一个小观察",
    date: "2026-11-08",
    summary: "用于检查随笔标题、日期、摘要和详情是否对应的测试内容。",
    isTestData: true,
    content: `本篇是功能测试随笔，不是作者的真实生活记录。

## 从一个小观察开始

随笔可以记录一个问题、一段阅读感受，或一个尚未形成结论的想法。

这段正文用于验证卡片进入详情后，标题、日期和内容保持一致。`,
  },
  {
    slug: "test-first-note",
    title: "【测试随笔】第一条记录",
    date: "2026-11-01",
    summary: "发布日期最早的测试随笔，用于验证时间正序和无封面占位。",
    isTestData: true,
    content: `本篇是最早发布日期的功能测试数据，不代表真实经历。

## 留下记录

这里可以放一段简短的思考。没有封面时，列表仍应显示纯色区域和完整文字。

切换到时间正序时，这篇随笔应该排在最前面。`,
  },
  {
    slug: "test-a-weekly-pause",
    title: "【测试随笔】留一点停顿",
    date: "2026-11-15",
    summary: "发布日期最新的测试随笔，复用现有小镇预览作为测试封面。",
    coverImage: "/pixel-town/preview-day.webp",
    isTestData: true,
    content: `本篇是功能测试数据，封面复用站内已有图片，不代表真实生活记录。

## 留一点停顿

这里用来演示随笔的基础阅读布局，包含标题、段落和列表：

- 记录一个想法。
- 整理一段观察。
- 保留下一次继续思考的空间。

默认按时间倒序排列时，这篇应该排在最前面。`,
  },
]

export function getEssayBySlug(slug: string) {
  return ESSAYS.find((essay) => essay.slug === slug)
}
