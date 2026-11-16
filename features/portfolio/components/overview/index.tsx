import { USER } from "@/features/portfolio/data/user"

import { CityIcon, DirectionIcon, MailIcon } from "./icons"
import { IntroItem } from "./intro-item"
import { CopyButton } from "../copy-button"
import { CurrentLocalTimeItem } from "./current-local-time-item"
export function Overview() {
  return (
    <div className="grid gap-x-4 gap-y-2.5 sm:grid-cols-2">
      <IntroItem icon={<DirectionIcon />} text={USER.direction}></IntroItem>
      <IntroItem icon={<CityIcon />} text={USER.city}></IntroItem>
      <CurrentLocalTimeItem timeZone={USER.timeZone} />
      <IntroItem icon={<MailIcon />} text={USER.email} href={"mailto:"+USER.email}>
         <CopyButton text={USER.email} />
      </IntroItem>
  

    </div>
  )
}
