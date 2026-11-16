import { Suspense } from "react"

import PixelTown from "./pixel-town"
import { readTownManifest } from "./pixel-town-assets"
import styles from "./pixel-town.module.css"

async function Town() {
  const town = await readTownManifest()
  return <PixelTown {...town} />
}

export function PixelTownSection() {
  return (
    <section className={styles.section} aria-label="Pixel Town 互动小镇">
      <Suspense
        fallback={
          <div
            className={styles.viewport}
            role="status"
            aria-label="正在准备小镇"
          >
            <div className={styles.preview} aria-hidden="true" />
          </div>
        }
      >
        <Town />
      </Suspense>
    </section>
  )
}
