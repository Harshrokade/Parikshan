"use client"

import { useState, useEffect } from "react"
import { Bot } from "lucide-react"

interface AIInterviewerAvatarProps {
  speaking: boolean
  emotion?: "neutral" | "happy" | "thinking"
  className?: string
}

export function AIInterviewerAvatar({ speaking, emotion = "neutral", className = "" }: AIInterviewerAvatarProps) {
  const [animationFrame, setAnimationFrame] = useState(0)

  // Simple animation effect when the AI is speaking
  useEffect(() => {
    let animationId: number

    if (speaking) {
      let frame = 0
      const animate = () => {
        frame = (frame + 1) % 3 // 3 subtle animation frames
        setAnimationFrame(frame)
        animationId = requestAnimationFrame(animate)
      }

      animationId = requestAnimationFrame(animate)
    } else {
      setAnimationFrame(0)
    }

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId)
      }
    }
  }, [speaking])

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <div
        className={`
        rounded-full bg-primary-100 dark:bg-[rgba(0,163,255,0.15)] p-4
        ${speaking ? "animate-pulse" : ""}
        transition-all duration-300
      `}
      >
        {/* Fallback bot icon */}
        <Bot
          className={`
            h-16 w-16 text-primary-600 dark:text-[#00A3FF]
            ${speaking ? "scale-" + (1 + animationFrame * 0.05) : ""}
            transition-transform duration-200
          `}
        />

        {/* Circular glow effect */}
        <div
          className={`
          absolute inset-0 rounded-full 
          bg-gradient-to-r from-primary-200 to-accent-200
          dark:from-[rgba(0,163,255,0.2)] dark:to-[rgba(139,92,246,0.2)]
          opacity-${speaking ? "70" : "0"}
          blur-md -z-10 transition-opacity duration-300
        `}
        ></div>
      </div>

      {/* Status indicator */}
      <div
        className={`
        absolute bottom-0 right-0 h-4 w-4 rounded-full
        ${speaking ? "bg-green-500" : "bg-blue-500"}
        border-2 border-white dark:border-gray-800
      `}
      ></div>

      {/* Emotion text for debugging - can be removed in production */}
      {/* <div className="absolute -bottom-6 text-xs text-gray-500">
        {emotion} {speaking ? '(speaking)' : ''}
      </div> */}
    </div>
  )
}

