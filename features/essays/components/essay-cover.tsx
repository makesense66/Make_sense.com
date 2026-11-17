"use client"

import Image from "next/image"
import { useState } from "react"

import styles from "./macrame-wall.module.css"

export function EssayCover({ coverImage }: { coverImage?: string }) {
  const [failed, setFailed] = useState(false)

  return (
    <div className={styles.cover} aria-hidden="true">
      {coverImage && !failed && (
        <Image
          src={coverImage}
          alt=""
          fill
          unoptimized
          sizes="(min-width: 1100px) 250px, (min-width: 760px) 220px, (min-width: 600px) 260px, 240px"
          className="object-cover"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  )
}
