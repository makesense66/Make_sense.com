import { STACK } from "@/features/portfolio/data/tech-stack"

import { Panel, PanelHeader, PanelTitle } from "./panel"
import { TechIcon } from "./tech-stack-icons"

export function TechStack() {
  return (
    <Panel id="stack" className="mt-8" aria-labelledby="stack-title">
      <PanelHeader>
        <PanelTitle id="stack-title">
          技术栈
        </PanelTitle>
      </PanelHeader>

      <div className="divide-y divide-line">
        {STACK.map((item, index) => {
          return (
            <div
              key={item.key}
              className="grid items-start gap-y-2 py-4 sm:grid-cols-[12rem_1fr]"
            >
              <h3 id={`stack-category-${item.key}`} className="px-4 text-sm leading-6">
                <span className="mr-1.5 font-mono text-muted-foreground/80" aria-hidden>{String(index + 1).padStart(2, "0")}</span>
                {item.title}
              </h3>
              <ul
                aria-labelledby={`stack-category-${item.key}`}
                className="flex min-w-0 flex-wrap gap-1.5 px-4 sm:border-l sm:border-dashed sm:border-line"
              >
                {item.content.map((tech) => (
                  <li key={tech.icon} className="flex">
                    <a
                      href={tech.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-6 items-center gap-1.25 rounded-full border border-border bg-zinc-50/80 dark:bg-zinc-900/80 px-2 py-0.5 font-mono text-xs text-foreground transition-colors hover:bg-foreground/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30"
                    >
                      <TechIcon name={tech.icon} className="size-3.5 shrink-0 text-muted-foreground" />
                      {tech.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
    </Panel>
  )
}