import type { CSSProperties } from "react"

import styles from "./yodali-mark-isometric.module.css"

type RainDropStyle = CSSProperties & {
  "--drop-x": string
  "--drop-delay": string
  "--drop-duration": string
  "--drop-start": string
  "--drop-end": string
}

type RainDrop = {
  id: number
  style: RainDropStyle
}

// 固定种子让雨滴布局保持稳定，动画本身交给 CSS 循环播放。
function createRainDrops(seed: number): RainDrop[] {
  let randomState = seed >>> 0
  const random = () => {
    randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0
    return randomState / 4294967296
  }

  const drops: RainDrop[] = []
  let position = 0

  while (position < 100) {
    position += 3 + Math.floor(random() * 4)
    if (position > 99) break

    drops.push({
      id: drops.length,
      style: {
        "--drop-x": `${position}%`,
        "--drop-delay": `${(-random() * 1.2).toFixed(3)}s`,
        "--drop-duration": `${(0.6 + random() * 0.18).toFixed(3)}s`,
        "--drop-start": `${(-3 - random() * 6).toFixed(2)}%`,
        "--drop-end": `${(84 + random() * 7).toFixed(2)}%`,
      },
    })
  }

  return drops
}

const RAIN_LAYERS = [
  { name: "back", className: styles.backRow, drops: createRainDrops(73) },
  { name: "front", className: styles.frontRow, drops: createRainDrops(29) },
]

export function YodaliMarkIsometric() {
  return (
    <div className={styles.scene} aria-hidden="true">
      {RAIN_LAYERS.map((layer) => (
        <div key={layer.name} className={`${styles.rain} ${layer.className}`}>
          {layer.drops.map((drop) => (
            <div key={drop.id} className={styles.drop} style={drop.style}>
              <div className={styles.stem} />
              <div className={styles.splat} />
            </div>
          ))}
        </div>
      ))}

      <svg
        className={styles.mark}
        viewBox="0 0 556 354"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* 当前首页只渲染一个标记，这两个 ID 用于复用字形和斜线纹理。 */}
          <pattern
            id="yodali-rain-mark-hatch"
            width="8"
            height="8"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M-1 1 1-1 M0 8 8 0 M7 9 9 7"
              fill="none"
              stroke="var(--mark-hatch)"
              strokeWidth="0.8"
            />
          </pattern>
          <text
            id="yodali-rain-mark-face"
            x="278"
            y="177"
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily="var(--font-cjk), 'Microsoft YaHei', 'PingFang SC', sans-serif"
            fontSize="144"
            fontWeight="900"
            letterSpacing="-4"
          >
            有道狸
          </text>
        </defs>

        {/* 下层轮廓提供轻微厚度；正面用页面底色遮住后方雨滴。 */}
        <use
          href="#yodali-rain-mark-face"
          transform="translate(0 6)"
          fill="var(--background)"
          stroke="var(--mark-outline)"
          strokeWidth="1"
        />
        <use
          href="#yodali-rain-mark-face"
          fill="var(--background)"
          stroke="var(--mark-outline)"
          strokeWidth="1"
        />
        <use
          href="#yodali-rain-mark-face"
          fill="url(#yodali-rain-mark-hatch)"
        />
      </svg>
    </div>
  )
}
