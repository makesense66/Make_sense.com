"use client"

import { useEffect, useState } from "react"
import { ClockIcon } from "./icons"
import { IntroItem } from "./intro-item"
type CurrentLocalTimeItemProps = {
  timeZone: string
}

function formatTime(timeZone: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date())
}

export function CurrentLocalTimeItem({
  timeZone,
}: CurrentLocalTimeItemProps) {
  const [timeString, setTimeString] = useState("")

  useEffect(() => {
    function updateTime(){
        setTimeString(formatTime(timeZone));
    }
    updateTime();
    const timer = setInterval(updateTime, 60_000);
    return ()=>{
        clearInterval(timer);
    }
  }, [timeZone])

  return (
    <IntroItem icon={<ClockIcon />} text={timeString || "--:--"} />
  )
}
