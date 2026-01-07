"use client"

import { motion } from "framer-motion"
import { Bell, Gem } from "lucide-react"
import { Button } from "@/components/ui/button"
import AnimatedHamburger from "./animated-hamburger"
import { useSidebarStore } from "@/lib/store"
import { Sparkles } from "lucide-react"

export default function MobileNavbar() {
  const { isOpen, toggle } = useSidebarStore()
  const credits = 1247

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", damping: 20, stiffness: 300 }}
      className="fixed top-0 left-0 right-0 h-16 z-40 lg:hidden"
    >
      {/* Glassmorphism background */}
      <div className="absolute inset-0 bg-black/80 backdrop-blur-xl border-b border-white/10" />

      <div className="relative flex items-center justify-between h-full px-4">
        {/* Hamburger Menu */}
        <AnimatedHamburger isOpen={isOpen} onClick={toggle} />

        {/* Logo */}
        <motion.div className="flex items-center gap-2" whileTap={{ scale: 0.95 }}>
          <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
            AEON
          </span>
        </motion.div>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {/* Mini Credits */}
          <motion.div
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-yellow-600/20 border border-yellow-500/30 rounded-lg"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Gem className="w-3.5 h-3.5 text-yellow-400" />
            <span className="text-sm font-semibold text-yellow-300">{credits.toLocaleString()}</span>
          </motion.div>

          {/* Notifications */}
          <Button variant="ghost" size="icon" className="relative w-10 h-10">
            <Bell className="w-5 h-5" />
            <motion.div
              className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
            />
          </Button>
        </div>
      </div>
    </motion.header>
  )
}
