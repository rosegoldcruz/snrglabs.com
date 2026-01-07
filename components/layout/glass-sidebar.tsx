"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  Video,
  ImageIcon,
  Music,
  TrendingUp,
  BarChart3,
  Bot,
  User,
  Gem,
  Zap,
  Home,
  Code,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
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

export default function GlassSidebar() {
  const pathname = usePathname()
  const credits = 1247
  const { isCollapsed, toggleCollapse } = useSidebarStore()

  return (
    <motion.div
      initial={{ x: -100, opacity: 0 }}
      animate={{
        x: 0,
        opacity: 1,
        width: isCollapsed ? 88 : 288,
      }}
      transition={{ type: "spring", damping: 20, stiffness: 200 }}
      className="hidden lg:flex h-screen fixed left-0 top-0 z-30 flex-col p-4"
    >
      <div className="flex-1 bg-black/40 backdrop-blur-2xl border border-white/10 rounded-3xl flex flex-col overflow-hidden relative">
        {/* Glow effect */}
        <div className="absolute inset-0 rounded-3xl bg-gradient-to-b from-cyan-500/10 via-transparent to-orange-500/10 pointer-events-none" />

        {/* Collapse toggle button */}
        <motion.button
          onClick={toggleCollapse}
          className="absolute -right-3 top-1/2 -translate-y-1/2 z-40 w-6 h-12 bg-black/80 backdrop-blur-xl border border-white/20 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4 text-white/60" />
          ) : (
            <ChevronLeft className="w-4 h-4 text-white/60" />
          )}
        </motion.button>

        {/* Logo */}
        <div className="p-4 border-b border-white/5 relative">
          <div className="flex items-center gap-3">
            <motion.div
              className="relative flex-shrink-0"
              whileHover={{ scale: 1.05, rotate: 5 }}
              whileTap={{ scale: 0.95 }}
            >
              <Image src="/images/snrglabs.png" alt="SNRG Labs" width={40} height={40} className="rounded-xl" />
              <motion.div
                className="absolute inset-0 rounded-xl bg-gradient-to-br from-cyan-500 to-orange-500 blur-xl opacity-30"
                animate={{ opacity: [0.2, 0.4, 0.2] }}
                transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
              />
            </motion.div>
            <AnimatePresence>
              {!isCollapsed && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  className="overflow-hidden"
                >
                  <span className="text-xl font-bold bg-gradient-to-r from-cyan-300 via-white to-orange-300 bg-clip-text text-transparent whitespace-nowrap">
                    AEON
                  </span>
                  <div className="text-xs text-cyan-400/60 font-medium whitespace-nowrap">by SNRG Labs</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Home link */}
          <AnimatePresence>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
              >
                <Link href="/">
                  <motion.div
                    className="mt-3 flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white/60 hover:text-white hover:bg-white/10 transition-all"
                    whileHover={{ x: 2 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Home className="w-4 h-4" />
                    <span className="text-sm">Back to Home</span>
                  </motion.div>
                </Link>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Collapsed home link */}
          {isCollapsed && (
            <Link href="/">
              <motion.div
                className="mt-3 flex items-center justify-center p-2 rounded-lg bg-white/5 border border-white/10 text-white/60 hover:text-white hover:bg-white/10 transition-all"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Home className="w-4 h-4" />
              </motion.div>
            </Link>
          )}
        </div>

        {/* Credits */}
        <div className="p-3 relative">
          <motion.div
            className={`relative flex items-center ${isCollapsed ? "justify-center" : "gap-3"} px-3 py-3 bg-gradient-to-r from-cyan-500/10 via-orange-500/10 to-pink-500/10 border border-cyan-500/20 rounded-2xl overflow-hidden`}
            whileHover={{ scale: 1.02 }}
          >
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent -skew-x-12"
              animate={{ x: ["-200%", "200%"] }}
              transition={{ duration: 3, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
            />
            <div className="relative w-10 h-10 bg-gradient-to-br from-cyan-400 via-orange-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/30 flex-shrink-0">
              <Gem className="w-5 h-5 text-white" />
            </div>
            <AnimatePresence>
              {!isCollapsed && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  className="relative overflow-hidden"
                >
                  <div className="font-bold text-lg text-transparent bg-gradient-to-r from-cyan-300 via-orange-300 to-pink-300 bg-clip-text whitespace-nowrap">
                    {credits.toLocaleString()}
                  </div>
                  <div className="text-xs text-cyan-400/60 flex items-center gap-1 whitespace-nowrap">
                    <Zap className="w-3 h-3" /> Credits
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2 py-2 space-y-1 overflow-y-auto relative">
          {sidebarItems.map((item, index) => {
            const Icon = item.icon
            const isActive = pathname === item.href

            return (
              <Link key={item.href} href={item.href}>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`relative flex items-center ${isCollapsed ? "justify-center" : "gap-3"} px-3 py-3 rounded-xl transition-all ${
                    isActive ? "bg-white/10" : "hover:bg-white/5"
                  }`}
                  whileHover={{ x: isCollapsed ? 0 : 4 }}
                  whileTap={{ scale: 0.98 }}
                  title={isCollapsed ? item.label : undefined}
                >
                  {isActive && (
                    <>
                      <motion.div
                        layoutId="activeTab"
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-cyan-500/20 via-orange-500/20 to-pink-500/20 border border-cyan-500/30"
                        transition={{ type: "spring", damping: 20, stiffness: 300 }}
                      />
                      <motion.div
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-cyan-400 via-orange-400 to-pink-400 rounded-full"
                        layoutId="activeIndicator"
                      />
                    </>
                  )}
                  <div
                    className={`relative w-9 h-9 rounded-xl flex items-center justify-center bg-gradient-to-br ${item.color} ${
                      isActive ? "shadow-lg shadow-cyan-500/30" : "opacity-70"
                    } flex-shrink-0`}
                  >
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                  <AnimatePresence>
                    {!isCollapsed && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: "auto" }}
                        exit={{ opacity: 0, width: 0 }}
                        className={`relative font-medium whitespace-nowrap overflow-hidden ${isActive ? "text-white" : "text-white/60"}`}
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {isActive && !isCollapsed && (
                    <motion.div
                      className="relative ml-auto w-2 h-2 bg-gradient-to-r from-cyan-400 to-orange-400 rounded-full flex-shrink-0"
                      animate={{ scale: [1, 1.3, 1], opacity: [1, 0.7, 1] }}
                      transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
                    />
                  )}
                </motion.div>
              </Link>
            )
          })}
        </nav>

        {/* Bottom */}
        <div className="h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
        <div className="p-3 text-center">
          <AnimatePresence>
            {!isCollapsed ? (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-xs text-white/30"
              >
                AEON v2.0 — SNRG Labs
              </motion.p>
            ) : (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-xs text-white/30"
              >
                v2.0
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  )
}
