"use client"

import Image from "next/image"
import { useState } from "react"

export function EssayCover({ coverImage }: { coverImage?: string }) {
  const [failed, setFailed] = useState(false)

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-muted" aria-hidden="true">
      {coverImage && !failed && (
        <Image
          src={coverImage}
          alt=""
          fill
          unoptimized
          sizes="(min-width: 640px) 384px, 100vw"
          className="object-cover"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  )
}
