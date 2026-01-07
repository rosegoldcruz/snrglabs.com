"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "framer-motion"
import { Video, ImageIcon, Music, TrendingUp, BarChart3, Bot, User, Sparkles, Gem } from "lucide-react"

const sidebarItems = [
  { href: "/studio", label: "Studio", icon: Video, color: "from-purple-500 to-violet-600" },
  { href: "/image", label: "Image", icon: ImageIcon, color: "from-pink-500 to-rose-600" },
  { href: "/audio", label: "Audio", icon: Music, color: "from-blue-500 to-cyan-600" },
  { href: "/marketing", label: "Marketing", icon: TrendingUp, color: "from-green-500 to-emerald-600" },
  { href: "/analytics", label: "Analytics", icon: BarChart3, color: "from-orange-500 to-amber-600" },
  { href: "/agents", label: "Agents", icon: Bot, color: "from-indigo-500 to-purple-600" },
  { href: "/account", label: "Account", icon: User, color: "from-gray-500 to-slate-600" },
]

export default function DesktopSidebar() {
  const pathname = usePathname()
  const credits = 1247

  return (
    <div className="hidden lg:flex w-64 h-screen bg-black/90 backdrop-blur-xl border-r border-white/10 fixed left-0 top-0 z-40 flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <motion.div
            className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl flex items-center justify-center"
            whileHover={{ scale: 1.05, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
          >
            <Sparkles className="w-5 h-5 text-white" />
          </motion.div>
          <span className="text-xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
            AEON
          </span>
        </div>
      </div>

      {/* Credits */}
      <div className="p-4">
        <motion.div
          className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-yellow-600/20 to-orange-600/20 border border-yellow-500/30 rounded-xl"
          whileHover={{ scale: 1.02 }}
        >
          <div className="w-9 h-9 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-lg flex items-center justify-center">
            <Gem className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="font-bold text-yellow-300">{credits.toLocaleString()}</div>
            <div className="text-xs text-yellow-400/70">Credits</div>
          </div>
        </motion.div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {sidebarItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href

          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                  isActive
                    ? "bg-gradient-to-r from-purple-600/30 to-blue-600/20 border border-purple-500/30"
                    : "hover:bg-white/5"
                }`}
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center bg-gradient-to-br ${item.color} ${
                    isActive ? "shadow-lg shadow-purple-500/25" : "opacity-70"
                  }`}
                >
                  <Icon className="w-4 h-4 text-white" />
                </div>
                <span className={`font-medium ${isActive ? "text-white" : "text-gray-400"}`}>{item.label}</span>
                {isActive && (
                  <motion.div
                    className="ml-auto w-2 h-2 bg-purple-400 rounded-full"
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
                  />
                )}
              </motion.div>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
