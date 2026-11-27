"use client"

import { useId } from "react"

import styles from "./site-footer.module.css"

export function SiteFooterBrand() {
  const gradientId = useId()

  return (
    <div className={styles.brand} aria-hidden="true">
      <div className={styles.brandViewport}>
        <div className={styles.brandPosition}>
          <svg viewBox="0 0 1000 320" className={styles.brandSvg} xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient
                id={gradientId}
                gradientUnits="userSpaceOnUse"
                x1="500"
                y1="1"
                x2="500"
                y2="320"
              >
                <stop offset="0.625" stopColor="var(--foreground)" stopOpacity="0" />
                <stop offset="1" stopColor="var(--foreground)" />
              </linearGradient>
            </defs>
            <text
              x="500"
              y="250"
              textAnchor="middle"
              fontFamily="var(--font-cjk), 'Microsoft YaHei', 'PingFang SC', sans-serif"
              fontSize="280"
              fontWeight="900"
              textLength="940"
              lengthAdjust="spacingAndGlyphs"
              fill={"url(#" + gradientId + ")"}
              stroke="var(--foreground)"
              strokeOpacity="0.1"
              strokeWidth="2"
              paintOrder="stroke fill"
            >
              有道狸
            </text>
          </svg>
        </div>
      </div>
    </div>
  )
}
