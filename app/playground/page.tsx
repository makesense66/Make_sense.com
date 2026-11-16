"use client"
import { FlipSentences } from "@/features/portfolio/components/flip-sentences"
import { USER } from "@/features/portfolio/data/user"
import { useRef } from "react"
import {
  VolumeIcon,
  type VolumeIconHandle,
} from "@/features/portfolio/components/animated-icons/volume-icon"
import { useSound } from "@/hooks/use-sound"
import PronounceMyName from "@/features/portfolio/components/pronounce-my-name"

export default function PlaygroundPage() {
  const volumeIconRef = useRef<VolumeIconHandle>(null)
  const [play,{isPlaying}] = useSound("/sounds/name.mp3",{
    volume : 0.5,
    interrupt:true,
  })
  const handlePlayClick = ()=>{
    volumeIconRef.current?.startAnimation()
    play()
  }
  return (
    <main className="p-8">
      <h1 className="mb-4 text-xl">文字轮换预览</h1>

      <FlipSentences className="h-12">
        {USER.flipSentences}
      </FlipSentences>

      <PronounceMyName 
        className="mt-8"
        namePronunciationUrl="/sounds/name.mp3"
      />
    </main>
  )
}