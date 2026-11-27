import Markdown from "react-markdown"
import remarkGfm from "remark-gfm"
import remarkMath from "remark-math"
import rehypeKatex from "rehype-katex"
import "katex/dist/katex.min.css"
import base from "./post-content.module.css"
import styles from "./note-content.module.css"

export function NoteContent({ content, emptyMessage = "这篇笔记暂无正文。" }: { content: string; emptyMessage?: string }) {
  if (!content.trim()) return <p className="text-sm text-muted-foreground">{emptyMessage}</p>
  return (
    <div className={`${base.content} ${styles.note}`}>
      <Markdown
        skipHtml
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[[rehypeKatex, { trust: false, throwOnError: false, maxExpand: 1000, maxSize: 10 }]]}
        components={{ table: ({ children }) => <div className={styles.tableScroll}><table>{children}</table></div> }}
      >{content}</Markdown>
    </div>
  )
}
