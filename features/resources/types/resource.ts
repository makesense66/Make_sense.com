export type ResourceCategory = "开发工具" | "AI 工具" | "学习资源" | "设计灵感"

export const RESOURCE_CATEGORIES: ResourceCategory[] = ["开发工具", "AI 工具", "学习资源", "设计灵感"]

export type Resource = {
  id: string
  name: string
  description: string
  recommendation?: string
  url: string
  category: ResourceCategory
  icon?: string
  isExample?: boolean
}
