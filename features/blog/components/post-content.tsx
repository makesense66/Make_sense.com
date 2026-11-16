import Markdown from "react-markdown"

import styles from "./post-content.module.css"

type PostContentProps = {
  content: string
}

export function PostContent({ content }: PostContentProps) {
  return (
    <div className={styles.content}>
      <Markdown>{content}</Markdown>
    </div>
  )
}
