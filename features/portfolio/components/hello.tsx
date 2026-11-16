import { USER } from "@/features/portfolio/data/user"

import { Panel, PanelContent, PanelHeader, PanelTitle } from "./panel"
import { HelloTitle } from "./hello-title"

export function Hello() {
  return (
    <Panel id="hello" className="mt-8" aria-labelledby="hello-title">
      <PanelHeader className="border-b-0 py-0">
        <PanelTitle id="hello-title" className="font-handwritten text-3xl leading-none">
          <HelloTitle />
        </PanelTitle>
      </PanelHeader>

      <PanelContent>
        <div className="space-y-4 text-base leading-7 text-pretty">
          {USER.about.map((item)=>(
            <p key={item}>{item}</p>
          ))}
        </div>
      </PanelContent>
    </Panel>
  )
}



