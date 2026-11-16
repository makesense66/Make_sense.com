"use client"

import { useState } from "react"
import { BoxIcon, ChevronDownIcon, ExternalLinkIcon } from "lucide-react"

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { IconTile } from "@/components/ui/icon-tile"
import type { Project } from "../../types/projects"

type ProjectItemProps = { project: Project }

export function ProjectItem({ project }: ProjectItemProps) {
  const [open, setOpen] = useState(false)

  return (
    <Collapsible open={open} onOpenChange={setOpen} render={<article />}>
      <header className="flex items-center transition-colors hover:bg-accent-muted">
        <IconTile className="mx-4"><BoxIcon /></IconTile>
        <div className="flex min-w-0 flex-1 items-center gap-3 border-l border-dashed border-line p-4">
          <div className="min-w-0 flex-1">
            <h3 className="mb-1 text-base leading-snug font-medium text-balance">
              <CollapsibleTrigger
                type="button"
                className="flex cursor-pointer items-center gap-2 rounded text-left hover:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30"
              >
                {project.name}
                <ChevronDownIcon className={"size-4 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none " + (open ? "rotate-180" : "")} aria-hidden />
              </CollapsibleTrigger>
            </h3>
            <p className="text-sm text-muted-foreground">{project.period}</p>
          </div>
          {project.url && (
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={"访问项目：" + project.name}
              className="flex size-6 shrink-0 items-center justify-center rounded text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30"
            >
              <ExternalLinkIcon className="size-4" aria-hidden />
            </a>
          )}
        </div>
      </header>
      <CollapsibleContent keepMounted>
        <div className="space-y-4 border-t border-line p-4">
          <p className="text-base leading-7 text-pretty">{project.description}</p>
          <ul className="flex flex-wrap gap-1.5" aria-label="技术标签">
            {project.tags.map((tag) => (
              <li key={tag} className="inline-flex items-center rounded-full border border-border bg-zinc-50 px-1.5 py-0.5 font-mono text-xs text-muted-foreground dark:bg-zinc-900">
                {tag}
              </li>
            ))}
          </ul>
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}
