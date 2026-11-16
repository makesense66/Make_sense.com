"use client"
import { cn } from "cn"
import { useRef } from "react"
import {
  VolumeIcon,
  type VolumeIconHandle,
} from "@/features/portfolio/components/animated-icons/volume-icon"
import { useSound } from "@/hooks/use-sound"

export default function PronounceMyName({
    className,
    namePronunciationUrl,
}:{
    className?:string,
    namePronunciationUrl:string
}) {
  const volumeIconRef = useRef<VolumeIconHandle>(null)
  const [play] = useSound(namePronunciationUrl,{
    volume : 0.5,
    interrupt:true,
  })
  const handlePlayClick = ()=>{
    volumeIconRef.current?.startAnimation()
    play()
  }
  return (
      <button
         className={cn("relative flex items-center justify-center text-muted-foreground transition-[color,scale] will-change-[scale] select-none hover:text-foreground active:scale-[0.9] touch-manipulation",
            className)}
        onClick={handlePlayClick}
        aria-label="Pronounce my name"
        >
            <span className="absolute size-12 pointer-fine:hidden" aria-hidden/>
            <VolumeIcon ref={volumeIconRef} className="size-4.5" aria-hidden />
            
        </button>
    
  )
}