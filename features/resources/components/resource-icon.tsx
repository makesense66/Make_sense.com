"use client"

import Image from "next/image"
import { GlobeIcon } from "lucide-react"
import { useState } from "react"

import { getResourceHref } from "../lib/resource-url"

export function ResourceIcon({ icon }: { icon?: string }) {
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const local = icon?.startsWith("/") && !icon.startsWith("//") && !icon.includes("\\")
  const src = local ? icon : icon ? getResourceHref(icon) : undefined

  return (
    <span className="relative flex size-12 shrink-0 items-center justify-center rounded-lg border border-line bg-muted text-muted-foreground" aria-hidden="true">
      {(!src || failed || !loaded) && <GlobeIcon className="size-6" />}
      {src && !failed && (
        <Image
          src={src}
          width={28}
          height={28}
          alt=""
          unoptimized
          className={"absolute size-7 object-contain " + (loaded ? "opacity-100" : "opacity-0")}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
    </span>
  )
}
