import { IconTile } from "@/components/ui/icon-tile"
import type { ReactNode } from "react"

type IntroItemProps = {
  icon: ReactNode
  text: string
  href?:string
  children?:ReactNode
}

export function IntroItem({ icon, text,href,children }: IntroItemProps) {
  return (
    <div className="flex min-w-0 items-center gap-4 font-mono text-sm">
      <IconTile>{icon}</IconTile>
      {href?<a href={href} className="min-w-0 break-words underline-offset-3 hover:underline">{text}</a>:<p className="min-w-0 text-balance">{text}</p>}
      {children}
    </div>
  )
}
