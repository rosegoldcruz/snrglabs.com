"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence, useDragControls, type PanInfo } from "framer-motion"
import { Video, ImageIcon, Music, TrendingUp, BarChart3, Bot, User, Sparkles, Gem, X } from "lucide-react"
import { useSidebarStore } from "@/lib/store"

const sidebarItems = [
  { href: "/studio", label: "Studio", icon: Video, color: "from-purple-500 to-violet-600" },
  { href: "/image", label: "Image", icon: ImageIcon, color: "from-pink-500 to-rose-600" },
  { href: "/audio", label: "Audio", icon: Music, color: "from-blue-500 to-cyan-600" },
  { href: "/marketing", label: "Marketing", icon: TrendingUp, color: "from-green-500 to-emerald-600" },
  { href: "/analytics", label: "Analytics", icon: BarChart3, color: "from-orange-500 to-amber-600" },
  { href: "/agents", label: "Agents", icon: Bot, color: "from-indigo-500 to-purple-600" },
  { href: "/account", label: "Account", icon: User, color: "from-gray-500 to-slate-600" },
]

export default function MobileDrawer() {
  const pathname = usePathname()
  const { isOpen, close } = useSidebarStore()
  const dragControls = useDragControls()
  const constraintsRef = useRef<HTMLDivElement>(null)
  const credits = 1247

  // Close drawer on route change
  useEffect(() => {
    close()
  }, [pathname, close])

  // Prevent body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [isOpen])

  const handleDragEnd = (_: any, info: PanInfo) => {
    // Close if dragged more than 100px to the left or with velocity
    if (info.offset.x < -100 || info.velocity.x < -500) {
      close()
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 lg:hidden"
            onClick={close}
          />

          {/* Drawer */}
          <motion.div
            ref={constraintsRef}
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            drag="x"
            dragControls={dragControls}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={{ left: 0.2, right: 0 }}
            onDragEnd={handleDragEnd}
            className="fixed left-0 top-0 bottom-0 w-[85vw] max-w-[320px] bg-black/95 backdrop-blur-xl border-r border-white/10 z-50 lg:hidden will-change-transform"
            style={{ touchAction: "pan-y" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-white/10">
              <div className="flex items-center gap-3">
                <motion.div
                  className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl flex items-center justify-center"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Sparkles className="w-5 h-5 text-white" />
                </motion.div>
                <span className="text-xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
                  AEON
                </span>
              </div>
              <motion.button
                onClick={close}
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 border border-white/10"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Credits Display */}
            <div className="p-5">
              <motion.div
                className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-yellow-600/20 to-orange-600/20 border border-yellow-500/30 rounded-xl"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <div className="w-10 h-10 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-lg flex items-center justify-center">
                  <Gem className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="font-bold text-yellow-300 text-lg">{credits.toLocaleString()}</div>
                  <div className="text-xs text-yellow-400/70">Credits available</div>
                </div>
              </motion.div>
            </div>

            {/* Navigation */}
            <nav className="px-4 py-2 space-y-1">
              {sidebarItems.map((item, index) => {
                const Icon = item.icon
                const isActive = pathname === item.href

                return (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * index }}
                  >
                    <Link href={item.href} onClick={close}>
                      <motion.div
                        className={`flex items-center gap-4 px-4 py-3.5 rounded-xl transition-colors ${
                          isActive
                            ? "bg-gradient-to-r from-purple-600/30 to-blue-600/20 border border-purple-500/30"
                            : "active:bg-white/5"
                        }`}
                        whileHover={{ x: 4 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div
                          className={`w-10 h-10 rounded-lg flex items-center justify-center bg-gradient-to-br ${item.color} ${
                            isActive ? "shadow-lg shadow-purple-500/25" : "opacity-80"
                          }`}
                        >
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <span className={`font-medium text-base ${isActive ? "text-white" : "text-gray-400"}`}>
                          {item.label}
                        </span>
                        {isActive && (
                          <motion.div
                            className="ml-auto w-2 h-2 bg-purple-400 rounded-full"
                            animate={{ scale: [1, 1.3, 1] }}
                            transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
                          />
                        )}
                      </motion.div>
                    </Link>
                  </motion.div>
                )
              })}
            </nav>

            {/* Swipe hint */}
            <div className="absolute bottom-8 left-0 right-0 flex justify-center">
              <motion.div
                className="text-xs text-gray-500 flex items-center gap-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <motion.div
                  animate={{ x: [-3, 3, -3] }}
                  transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY }}
                >
                  ←
                </motion.div>
                Swipe to close
              </motion.div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
