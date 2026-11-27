import { pageMetadata, SITE_TITLE, SITE_DESCRIPTION } from "@/lib/metadata"


import {USER} from "@/features/portfolio/data/user"
import { FlipSentences } from "@/features/portfolio/components/flip-sentences"
import PronounceMyName from "@/features/portfolio/components/pronounce-my-name";
import { VerifiedIcon } from "@/features/portfolio/components/verified-icon";
import { PixelTownSection } from "@/features/pixel-town/pixel-town-section";
import { SocialLinks } from "@/features/portfolio/components/social-links";
import { Panel, PanelContent } from "@/features/portfolio/components/panel"
import { Overview } from "@/features/portfolio/components/overview"
import { Hello } from "@/features/portfolio/components/hello"
import { Projects } from "@/features/portfolio/components/projects"
import { TechStack } from "@/features/portfolio/components/tech-stack"
import { Blog } from "@/features/portfolio/components/blog"
import { ActivityCalendar } from "@/features/portfolio/components/activity-calendar"
import { ACTIVITY_RECORDS, ACTIVITY_YEAR } from "@/features/portfolio/data/activity-calendar"
export const metadata = {
  ...pageMetadata(SITE_TITLE, SITE_DESCRIPTION, "/"),
  title: { absolute: SITE_TITLE },
}

export default function Home() {
  return (
    <main className="w-full overflow-x-clip px-2">
      <div className="mx-auto w-full md:max-w-3xl">
        <div className="screen-line-bottom isolate  grid grid-cols-[auto_minmax(0,1fr)] grid-rows-[1fr_auto] border-x border-border after:z-1">
            <figure className="relative col-span-2 row-start-1 min-w-0 pt-6 pb-4 sm:col-start-1 sm:pt-8">
                <PixelTownSection />

                <figcaption className="pointer-events-none absolute right-2 bottom-2 text-sm/none tracking-wide text-muted-foreground/60 sm:right-4 sm:bottom-4">
                    Fig 1.
                </figcaption>
            </figure>

            <div className="relative z-10 col-start-1 row-start-2 flex flex-col pt-4">
              <div className="screen-line-top relative mt-auto size-30 shrink-0 rounded-full min-[24rem]:size-32 sm:size-40">
                <img src={USER.avatar} alt="头像" className="size-full rounded-[inherit] object-cover block select-none" />
                <div className="pointer-events-none absolute inset-0 rounded-[inherit] inset-ring-1 inset-ring-foreground/30 dark:inset-ring-foreground/10"/>
              </div>
            </div>

            <div className="col-start-2 row-start-2 flex flex-col pt-4">
              <div className="mt-auto border-t border-line">
                <div className="flex -translate-x-px items-center gap-2 pl-4">
                  <h1 className="-translate-y-px text-[2rem]/none font-medium tracking-tight">
                    {USER.displayName}
                  </h1>
                  <VerifiedIcon className="size-4.5" aria-hidden />
                  {USER.namePronunciationUrl && (
                    <PronounceMyName namePronunciationUrl={USER.namePronunciationUrl}/>
                  )}
                </div>
                <FlipSentences className="h-12.5 border-t border-line py-1 pl-4 sm:h-9">
                  {USER.flipSentences}
                </FlipSentences>
              </div>
            </div>
        </div>

        <Panel className="mt-8"><PanelContent><SocialLinks></SocialLinks></PanelContent></Panel>
        <Panel className="mt-8"><PanelContent><Overview></Overview></PanelContent></Panel>
        <ActivityCalendar key={ACTIVITY_YEAR} year={ACTIVITY_YEAR} records={ACTIVITY_RECORDS} />
        <Hello />
        <Blog />
        <TechStack />
        <Projects />
      </div>
      </main>
  );
}

