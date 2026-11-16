import type { Activity } from "react-activity-calendar"

import type { ActivityRecord } from "../../types/activity-calendar"

export function getActivityLevel(count: number): number {
  if (count <= 0) return 0
  if (count === 1) return 1
  if (count <= 3) return 2
  if (count <= 5) return 3
  return 4
}

export function buildCalendarActivities(year: number, records: ActivityRecord[]): Activity[] {
  const counts: Record<string, number> = {
    [year + "-01-01"]: 0,
    [year + "-12-31"]: 0,
  }

  for (const record of records) {
    if (record.date.startsWith(year + "-")) {
      counts[record.date] = (counts[record.date] ?? 0) + 1
    }
  }

  // 首尾日期固定全年范围，中间的空日期由组件库补齐。
  return Object.entries(counts).map(([date, count]) => ({
    date,
    count,
    level: getActivityLevel(count),
  })).sort((a, b) => a.date.localeCompare(b.date))
}

export function formatActivityDate(date: string) {
  const [year, month, day] = date.split("-")
  return year + "年" + Number(month) + "月" + Number(day) + "日"
}
