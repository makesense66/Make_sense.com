import Link from "next/link"

import type { Essay } from "../types/essay"
import { EssayCover } from "./essay-cover"
import styles from "./macrame-wall.module.css"

export function EssayCard({ essay }: { essay: Essay }) {
  return (
    <article className={styles.article}>
      <Link href={`/essays/${essay.slug}`} className={styles.photo}>
        <div className={styles.picture}>
          <EssayCover key={essay.coverImage ?? "no-cover"} coverImage={essay.coverImage} />
          <span aria-hidden="true" className={styles.wrapping} />
        </div>
        <div className={styles.caption}>
          {essay.isTestData && <span className={styles.testLabel}>功能测试数据</span>}
          <h2>{essay.title}</h2>
          <time dateTime={essay.date}>{essay.date}</time>
          <p className={styles.summary}>{essay.summary}</p>
        </div>
      </Link>
    </article>
  )
}
