export const NAV_ITEMS = [
  { title: "技术笔记", href: "/blog" },
  { title: "随笔", href: "/essays" },
  { title: "工具/资源推荐", href: "/resources" },
  { title: "留言板", href: "/guestbook" },
] as const

export function isNavActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(href + "/")
}
