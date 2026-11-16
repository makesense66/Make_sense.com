export type TechIconName =
  | "javascript"
  | "typescript"
  | "python"
  | "vue"
  | "react"
  | "nextjs"
  | "tailwindcss"
  | "motion"
  | "nodejs"
  | "mysql"

export type TechItem = {
  name: string
  href: string
  icon: TechIconName
}

export type TechCategory = {
  key: number
  title: string
  content: TechItem[]
}
