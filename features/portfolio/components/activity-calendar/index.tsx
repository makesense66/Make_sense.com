"use client"

import { useState } from "react"

import type { ActivityRecord } from "../../types/activity-calendar"
import { Panel } from "../panel"
import { CalendarGrid } from "./calendar-grid"
import { DayDetails } from "./day-details"
import styles from "./activity-calendar.module.css"

type ActivityCalendarProps = {
  year: number
  records: ActivityRecord[]
}

export function ActivityCalendar({ year, records }: ActivityCalendarProps) {
  const yearRecords = records.filter((record) => record.date.startsWith(year + "-"))
  const latestDate = yearRecords.map((record) => record.date).sort().at(-1) ?? null
  const [selectedDate, setSelectedDate] = useState<string | null>(latestDate)
  const selectedRecords = yearRecords.filter((record) => record.date === selectedDate)
  const activeDays = new Set(yearRecords.map((record) => record.date)).size

  return (
    <Panel id="activity-calendar" className="mt-8" aria-labelledby="activity-calendar-title">
      <header className={styles.header}>
        <h2 id="activity-calendar-title">学习／写作日历</h2>
        <span>{year}</span>
      </header>
      <CalendarGrid year={year} records={yearRecords} selectedDate={selectedDate} onSelectDate={setSelectedDate} />
      <div className={styles.footer}>
        <p>{yearRecords.length} 条记录 · {activeDays} 天有记录</p>
        <div className={styles.legend} aria-label="颜色越深，记录越多，最深表示六条或更多记录">
          <span>少</span>
          {[0, 1, 2, 3, 4].map((level) => <span key={level} className={styles.square} data-level={level} aria-hidden />)}
          <span>多</span>
        </div>
      </div>
      <DayDetails date={selectedDate} records={selectedRecords} />
    </Panel>
  )
}
