export type ActivityRecord = {
  id: string
  /** YYYY-MM-DD */
  date: string
  kind: "study" | "writing"
  title: string
  note?: string
}
