export type Post = {
  slug: string
  title: string
  date: string
  summary: string
  tags: string[]
  /** Markdown 格式的文章正文。 */
  content: string
}
