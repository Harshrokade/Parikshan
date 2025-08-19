"use client"

import { useState, useEffect } from "react"

interface AdvancedAIAvatarProps {
  speaking: boolean
  emotion: "neutral" | "happy" | "thinking" | "surprised"
  className?: string
}

export function AdvancedAIAvatar({ speaking, emotion = "neutral", className = "" }: AdvancedAIAvatarProps) {
  const [blinkState, setBlinkState] = useState(false)
  const [mouthState, setMouthState] = useState(0)

  // Blinking effect
  useEffect(() => {
    const blinkInterval = setInterval(
      () => {
        setBlinkState(true)
        setTimeout(() => setBlinkState(false), 200)
      },
      Math.random() * 3000 + 2000,
    ) // Random blink between 2-5 seconds

    return () => clearInterval(blinkInterval)
  }, [])

  // Mouth animation when speaking
  useEffect(() => {
    let animationId: number

    if (speaking) {
      let frame = 0
      const animate = () => {
        frame = (frame + 1) % 5
        setMouthState(frame < 3 ? frame : 5 - frame) // 0-1-2-1-0 pattern
        animationId = requestAnimationFrame(animate)
      }

      animationId = requestAnimationFrame(animate)
    } else {
      setMouthState(0)
    }

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId)
      }
    }
  }, [speaking])

  // Get facial expressions based on emotion
  const getEyeStyle = () => {
    if (blinkState) return "h-0.5 w-4 rounded-full"

    switch (emotion) {
      case "happy":
        return "h-3 w-3 rounded-full"
      case "thinking":
        return "h-3 w-3 rounded-full translate-y-0.5"
      case "surprised":
        return "h-4 w-4 rounded-full"
      default:
        return "h-3 w-3 rounded-full"
    }
  }

  const getMouthStyle = () => {
    if (speaking) {
      return `h-${1 + mouthState}  w-6 rounded-full`
    }

    switch (emotion) {
      case "happy":
        return "h-1.5 w-6 rounded-full border-t-0 border-2 border-current"
      case "thinking":
        return "h-0.5 w-4 rounded-full translate-x-2"
      case "surprised":
        return "h-3 w-3 rounded-full"
      default:
        return "h-0.5 w-5 rounded-full"
    }
  }

  return (
    <div className={`relative ${className}`}>
      <div
        className={`
        rounded-full bg-primary-100 dark:bg-[rgba(0,163,255,0.15)] p-4
        ${speaking ? "animate-pulse" : ""}
        transition-all duration-300
      `}
      >
        {/* Face container */}
        <div className="h-16 w-16 relative flex flex-col items-center justify-center">
          {/* Eyes */}
          <div className="flex gap-3 mb-3">
            <div className={`bg-primary-600 dark:bg-[#00A3FF] ${getEyeStyle()} transition-all duration-200`}></div>
            <div className={`bg-primary-600 dark:bg-[#00A3FF] ${getEyeStyle()} transition-all duration-200`}></div>
          </div>

          {/* Mouth */}
          <div className={`bg-primary-600 dark:bg-[#00A3FF] ${getMouthStyle()} transition-all duration-100`}></div>

          {/* Thinking bubble for thinking emotion */}
          {emotion === "thinking" && (
            <div className="absolute top-0 right-0 transform translate-x-2 -translate-y-1">
              <div className="h-1.5 w-1.5 rounded-full bg-primary-600 dark:bg-[#00A3FF] mb-0.5"></div>
              <div className="h-2 w-2 rounded-full bg-primary-600 dark:bg-[#00A3FF] mb-0.5 ml-1"></div>
              <div className="h-2.5 w-2.5 rounded-full bg-primary-600 dark:bg-[#00A3FF] ml-2"></div>
            </div>
          )}
        </div>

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
        absolute bottom-0 right-0 h-3 w-3 rounded-full
        ${speaking ? "bg-green-500" : "bg-blue-500"}
        border-2 border-white dark:border-gray-800
      `}
      ></div>
    </div>
  )
}

