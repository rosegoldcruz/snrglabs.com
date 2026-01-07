"use client"

import { useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence, type PanInfo } from "framer-motion"
import { Video, ImageIcon, Music, TrendingUp, BarChart3, Bot, User, Gem, X, Zap, Home, Code } from "lucide-react"
import { useSidebarStore } from "@/lib/store"

const sidebarItems = [
  { href: "/studio", label: "Studio", icon: Video, color: "from-purple-500 to-violet-600" },
  { href: "/image", label: "Image", icon: ImageIcon, color: "from-pink-500 to-rose-600" },
  { href: "/audio", label: "Audio", icon: Music, color: "from-cyan-500 to-blue-600" },
  { href: "/code", label: "Code", icon: Code, color: "from-cyan-400 to-teal-500" },
  { href: "/marketing", label: "Marketing", icon: TrendingUp, color: "from-green-500 to-emerald-600" },
  { href: "/analytics", label: "Analytics", icon: BarChart3, color: "from-orange-500 to-amber-600" },
  { href: "/agents", label: "Agents", icon: Bot, color: "from-indigo-500 to-purple-600" },
  { href: "/account", label: "Account", icon: User, color: "from-gray-400 to-slate-500" },
]

export default function GlassMobileDrawer() {
  const pathname = usePathname()
  const { isOpen, close } = useSidebarStore()
  const credits = 1247

  useEffect(() => {
    close()
  }, [pathname, close])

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
            className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 lg:hidden"
            onClick={close}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={{ left: 0.2, right: 0 }}
            onDragEnd={handleDragEnd}
            className="fixed left-0 top-0 bottom-0 w-[85vw] max-w-[320px] z-50 lg:hidden p-3"
            style={{ touchAction: "pan-y" }}
          >
            <div className="h-full bg-black/60 backdrop-blur-2xl border border-white/10 rounded-3xl flex flex-col overflow-hidden">
              {/* Glow effect - updated to SNRG cyan/orange colors */}
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-b from-cyan-500/10 via-transparent to-orange-500/10 pointer-events-none" />

              {/* Header - updated with SNRG Labs logo */}
              <div className="flex items-center justify-between p-5 border-b border-white/5 relative">
                <div className="flex items-center gap-3">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Image src="/images/snrglabs.png" alt="SNRG Labs" width={44} height={44} className="rounded-xl" />
                  </motion.div>
                  <div>
                    <span className="text-xl font-bold bg-gradient-to-r from-cyan-300 to-white bg-clip-text text-transparent">
                      AEON
                    </span>
                    <div className="text-xs text-cyan-400/60">by SNRG Labs</div>
                  </div>
                </div>
                <motion.button
                  onClick={close}
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 border border-white/10"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <X className="w-5 h-5 text-white/70" />
                </motion.button>
              </div>

              {/* Home link */}
              <div className="px-4 pt-4">
                <Link href="/" onClick={close}>
                  <motion.div
                    className="flex items-center gap-2 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white/60"
                    whileHover={{ x: 2, backgroundColor: "rgba(255,255,255,0.1)" }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Home className="w-5 h-5" />
                    <span className="font-medium">Back to Home</span>
                  </motion.div>
                </Link>
              </div>

              {/* Credits Display - updated colors */}
              <div className="p-4 relative">
                <motion.div
                  className="relative flex items-center gap-3 px-4 py-4 bg-gradient-to-r from-cyan-500/10 via-orange-500/10 to-pink-500/10 border border-cyan-500/20 rounded-2xl overflow-hidden"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent -skew-x-12"
                    animate={{ x: ["-200%", "200%"] }}
                    transition={{ duration: 3, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                  />
                  <div className="relative w-11 h-11 bg-gradient-to-br from-cyan-400 via-orange-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/30">
                    <Gem className="w-5 h-5 text-white" />
                  </div>
                  <div className="relative">
                    <div className="font-bold text-xl text-transparent bg-gradient-to-r from-cyan-300 via-orange-300 to-pink-300 bg-clip-text">
                      {credits.toLocaleString()}
                    </div>
                    <div className="text-xs text-cyan-400/60 flex items-center gap-1">
                      <Zap className="w-3 h-3" /> Credits available
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Navigation */}
              <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto relative">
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
                          className={`relative flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all ${
                            isActive ? "bg-white/10" : "active:bg-white/5"
                          }`}
                          whileHover={{ x: 4 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          {isActive && (
                            <motion.div className="absolute inset-0 rounded-xl bg-gradient-to-r from-cyan-500/20 via-orange-500/20 to-pink-500/20 border border-cyan-500/30" />
                          )}
                          <div
                            className={`relative w-11 h-11 rounded-xl flex items-center justify-center bg-gradient-to-br ${item.color} ${
                              isActive ? "shadow-lg shadow-cyan-500/30" : "opacity-80"
                            }`}
                          >
                            <Icon className="w-5 h-5 text-white" />
                          </div>
                          <span
                            className={`relative font-medium text-base ${isActive ? "text-white" : "text-white/60"}`}
                          >
                            {item.label}
                          </span>
                          {isActive && (
                            <motion.div
                              className="relative ml-auto w-2 h-2 bg-gradient-to-r from-cyan-400 to-orange-400 rounded-full"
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
              <div className="p-4 border-t border-white/5">
                <motion.div
                  className="text-xs text-white/30 flex items-center justify-center gap-2"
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
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
