"use client"

import { motion } from "framer-motion"

interface AnimatedHamburgerProps {
  isOpen: boolean
  onClick: () => void
}

export default function AnimatedHamburger({ isOpen, onClick }: AnimatedHamburgerProps) {
  return (
    <button
      onClick={onClick}
      className="relative w-11 h-11 flex items-center justify-center rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 active:scale-95 transition-transform"
      aria-label={isOpen ? "Close menu" : "Open menu"}
    >
      <div className="w-5 h-4 flex flex-col justify-between">
        <motion.span
          className="block h-0.5 w-full bg-white rounded-full origin-center"
          animate={isOpen ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        />
        <motion.span
          className="block h-0.5 w-full bg-white rounded-full"
          animate={isOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.15 }}
        />
        <motion.span
          className="block h-0.5 w-full bg-white rounded-full origin-center"
          animate={isOpen ? { rotate: -45, y: -7 } : { rotate: 0, y: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        />
      </div>
    </button>
  )
}
