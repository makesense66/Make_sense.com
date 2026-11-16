import type { ActivityRecord } from "../types/activity-calendar"

export const ACTIVITY_YEAR = 2026

// 每条真实记录占一项；同一天可以写多项，无需填写没有记录的日期。
export const ACTIVITY_RECORDS: ActivityRecord[] = [
  {
    id: "2026-10-30-nodejs-notes",
    date: "2026-10-30",
    // 整理笔记暂归为写作，也可以改成 "study"。
    kind: "writing",
    title: "整理 Node.js 笔记",
  },
]
