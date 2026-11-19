"use client"

import { useId, type PointerEvent } from "react"
import { motion, useReducedMotion, useSpring } from "motion/react"

import styles from "./site-footer.module.css"

export function SiteFooterBrand() {
  const gradientId = useId()
  const shouldReduceMotion = useReducedMotion()
  const gradientX = useSpring(500, { stiffness: 150, damping: 25 })

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (shouldReduceMotion || event.pointerType === "touch") return
    const bounds = event.currentTarget.getBoundingClientRect()
    if (!bounds.width) return
    // 与原站一致，只沿水平方向移动线性渐变的起点。
    gradientX.set(Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)) * 1000)
  }

  function handlePointerLeave() {
    if (shouldReduceMotion) return
    gradientX.set(500)
  }

  return (
    <div className={styles.brand} aria-hidden="true">
      <div className={styles.brandViewport} onPointerMove={handlePointerMove} onPointerLeave={handlePointerLeave}>
        <div className={styles.brandPosition}>
          <svg viewBox="0 0 1000 320" className={styles.brandSvg} xmlns="http://www.w3.org/2000/svg">
            <defs>
              <motion.linearGradient
                id={gradientId}
                gradientUnits="userSpaceOnUse"
                x1={shouldReduceMotion ? 500 : gradientX}
                y1="1"
                x2="500"
                y2="320"
              >
                <stop offset="0.625" stopColor="var(--foreground)" stopOpacity="0" />
                <stop offset="1" stopColor="var(--foreground)" />
              </motion.linearGradient>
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
