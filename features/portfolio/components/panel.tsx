import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

export function Panel({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      data-slot="panel"
      className={cn(
        "screen-line-top screen-line-bottom isolate border-x border-border after:z-1",
        className
      )}
      {...props}
    />
  )
}

export function PanelContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="panel-body"
      className={cn("p-4", className)}
      {...props}
    />
  )
}

export function PanelHeader({ className, ...props }: ComponentProps<"header">) {
  return <header data-slot="panel-header" className={cn("border-b border-line px-4 py-3", className)} {...props} />
}

export function PanelTitle({ className, ...props }: ComponentProps<"h2">) {
  return <h2 data-slot="panel-title" className={cn("font-heading text-base font-medium tracking-tight", className)} {...props} />
}

export function PanelTitleSup({ className, ...props }: ComponentProps<"sup">) {
  return <sup className={cn("-top-[0.75em] ml-1 text-sm font-medium tracking-normal text-muted-foreground", className)} {...props} />
}
