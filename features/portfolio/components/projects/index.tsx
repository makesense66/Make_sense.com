import { PROJECTS } from "@/features/portfolio/data/projects"

import { Panel, PanelHeader, PanelTitle } from "../panel"
import { ProjectItem } from "./project-item"

export function Projects() {
  return (
    <Panel id="projects" className="mt-8" aria-labelledby="projects-title">
      <PanelHeader>
        <PanelTitle id="projects-title">
          项目展示
          <span className="ml-2 font-mono text-sm font-normal text-muted-foreground">
            ({PROJECTS.length})
          </span>
        </PanelTitle>
      </PanelHeader>

      <ul className="divide-y divide-line">
        {PROJECTS.map((project) => (
          <li key={project.id}>
            <ProjectItem project={project} />
          </li>
        ))}
      </ul>
    </Panel>
  )
}