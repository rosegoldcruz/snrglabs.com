"use client"

import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import { Bell, Gem } from "lucide-react"
import { Button } from "@/components/ui/button"
import AnimatedHamburger from "./animated-hamburger"
import { useSidebarStore } from "@/lib/store"

export default function GlassMobileNav() {
  const { isOpen, toggle } = useSidebarStore()
  const credits = 1247

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", damping: 20, stiffness: 300 }}
      className="fixed top-0 left-0 right-0 z-40 lg:hidden p-3"
    >
      <div className="relative bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl overflow-hidden">
        {/* Glow effect - updated to SNRG cyan/orange colors */}
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-transparent to-orange-500/5 pointer-events-none" />

        <div className="relative flex items-center justify-between h-14 px-4">
          {/* Hamburger Menu */}
          <AnimatedHamburger isOpen={isOpen} onClick={toggle} />

          {/* Logo - updated with SNRG Labs logo */}
          <Link href="/">
            <motion.div className="flex items-center gap-2" whileTap={{ scale: 0.95 }}>
              <Image src="/images/snrglabs.png" alt="SNRG Labs" width={32} height={32} className="rounded-lg" />
              <span className="text-lg font-bold bg-gradient-to-r from-cyan-300 to-white bg-clip-text text-transparent">
                AEON
              </span>
            </motion.div>
          </Link>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {/* Mini Credits - updated colors */}
            <motion.div
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-cyan-500/10 to-orange-500/10 border border-cyan-500/20 rounded-xl"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Gem className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-sm font-semibold text-transparent bg-gradient-to-r from-cyan-300 to-orange-300 bg-clip-text">
                {credits.toLocaleString()}
              </span>
            </motion.div>

            {/* Notifications */}
            <Button variant="ghost" size="icon" className="relative w-9 h-9 rounded-xl bg-white/5">
              <Bell className="w-4 h-4 text-white/70" />
              <motion.div
                className="absolute top-1 right-1 w-2 h-2 bg-gradient-to-r from-cyan-500 to-orange-500 rounded-full"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
              />
            </Button>
          </div>
        </div>
      </div>
    </motion.header>
  )
}
