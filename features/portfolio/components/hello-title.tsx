"use client"

import { useEffect, useState } from "react"

export function timeGreet() {
  const hour = new Date().getHours()

  if (hour < 12) {
    return "Good morning"
  } else if (hour >= 12 && hour < 17) {
    return "Good afternoon"
  } else {
    return "Good evening"
  }
}

export function HelloTitle() {
  const [greeting, setGreeting] = useState("Hello")

  useEffect(() => {
    function updateGreeting() {
      setGreeting(timeGreet())
    }

    updateGreeting()
  }, [])

  return <>{greeting}</>
}
