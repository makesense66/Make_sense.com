import type { ActivityRecord } from "../../types/activity-calendar"
import { formatActivityDate } from "./calendar-utils"
import styles from "./activity-calendar.module.css"

type DayDetailsProps = {
  date: string | null
  records: ActivityRecord[]
}

export function DayDetails({ date, records }: DayDetailsProps) {
  return (
    <section id="activity-day-details" className={styles.details} aria-labelledby="activity-day-title" aria-live="polite">
      <h3 id="activity-day-title" className={styles.detailsTitle}>
        {date ? formatActivityDate(date) : "当天记录"}
      </h3>
      {!date ? (
        <p className={styles.hint}>点击一个日期，查看当天的学习或写作记录。</p>
      ) : records.length === 0 ? (
        <p className={styles.hint}>这一天还没有记录。</p>
      ) : (
        <ul className={styles.records}>
          {records.map((record) => (
            <li key={record.id} className={styles.record}>
              <span className={styles.kind}>{record.kind === "study" ? "学习" : "写作"}</span>
              <div>
                <p className={styles.recordTitle}>{record.title}</p>
                {record.note && <p className={styles.hint}>{record.note}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
