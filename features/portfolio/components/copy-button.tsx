"use client"

import { useState,useRef,useEffect } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { CopyIcon, CheckIcon, ErrorIcon } from "./copy-button-icons"
type CopyButtonProps = {
  text: string
}

export function CopyButton({ text }: CopyButtonProps) {
  const shouldReduceMotion = useReducedMotion()
  const [status, setStatus] = useState(0)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(()=>{
    return ()=>{
        if(timerRef.current!==null) clearTimeout(timerRef.current);
    }
  },[])
  async function handleCopy() {
    try{
        await  navigator.clipboard.writeText(text);
        setStatus(1);
    }catch{
        setStatus(2);
    }finally{
        if(timerRef.current!==null) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
            setStatus(0);
        }, 2000)
    }
    
  }

  

  return (
    <button 
    className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30"
    type="button" onClick={handleCopy}
    aria-label={
        status === 0 ? "复制" : status === 1 ? "已复制" : "复制失败"
    }
    >
      <span className="relative inline-flex size-4 items-center justify-center" aria-hidden>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={status}
            className="inline-flex size-4 items-center justify-center"
            initial={
              shouldReduceMotion
                ? { opacity: 1, scale: 1, filter: "blur(0px)" }
                : { opacity: 0, scale: 0.25, filter: "blur(4px)" }
            }
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={
              shouldReduceMotion
                ? { opacity: 0, scale: 1, filter: "blur(0px)" }
                : { opacity: 0, scale: 0.25, filter: "blur(4px)" }
            }
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { type: "spring", duration: 0.3, bounce: 0 }
            }
          >
            {status === 0 ? <CopyIcon /> : status === 1 ? <CheckIcon /> : <ErrorIcon />}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  )
}