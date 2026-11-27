// Restore this flag when the resources section is ready to publish.
export const RESOURCES_ENABLED = false

const ALL_NAV_ITEMS = [
  { title: "技术笔记", href: "/blog" },
  { title: "随笔", href: "/essays" },
  { title: "工具/资源推荐", href: "/resources" },
  { title: "留言板", href: "/guestbook" },
] as const

export const NAV_ITEMS = ALL_NAV_ITEMS.filter((item) => item.href !== "/resources" || RESOURCES_ENABLED)

export function isNavActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(href + "/")
}
