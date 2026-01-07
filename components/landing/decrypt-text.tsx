"use client"

import { useEffect, useState, useRef } from "react"
import { motion } from "framer-motion"

interface DecryptTextProps {
  text: string
  className?: string
  delay?: number
  speed?: number
}

const chars = "!@#$%^&*()_+-=[]{}|;:,.<>?0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"

export function DecryptText({ text, className = "", delay = 0, speed = 50 }: DecryptTextProps) {
  const [displayText, setDisplayText] = useState("")
  const [isDecrypting, setIsDecrypting] = useState(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsDecrypting(true)
      let iteration = 0
      const targetLength = text.length

      // Initialize with random characters
      setDisplayText(
        text
          .split("")
          .map(() => chars[Math.floor(Math.random() * chars.length)])
          .join(""),
      )

      intervalRef.current = setInterval(() => {
        setDisplayText((prev) =>
          text
            .split("")
            .map((char, index) => {
              if (char === " ") return " "
              if (index < iteration) return text[index]
              return chars[Math.floor(Math.random() * chars.length)]
            })
            .join(""),
        )

        iteration += 1 / 3

        if (iteration >= targetLength) {
          if (intervalRef.current) clearInterval(intervalRef.current)
          setDisplayText(text)
          setIsDecrypting(false)
        }
      }, speed)
    }, delay)

    return () => {
      clearTimeout(timeout)
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [text, delay, speed])

  return (
    <motion.span
      className={`font-mono ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, delay: delay / 1000 }}
    >
      {displayText ||
        text
          .split("")
          .map(() => chars[Math.floor(Math.random() * chars.length)])
          .join("")}
    </motion.span>
  )
}
