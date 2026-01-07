"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Video, ImageIcon, Music, TrendingUp, BarChart3, Bot, User, Sparkles } from "lucide-react"

const sidebarItems = [
  { href: "/studio", label: "Studio", icon: Video },
  { href: "/image", label: "Image", icon: ImageIcon },
  { href: "/audio", label: "Audio", icon: Music },
  { href: "/marketing", label: "Marketing", icon: TrendingUp },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/agents", label: "Agents", icon: Bot },
  { href: "/account", label: "Account", icon: User },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="w-64 h-screen bg-black/90 backdrop-blur-sm border-r border-gray-800 fixed left-0 top-0 z-40">
      {/* Logo */}
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold gradient-text">AEON</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="p-4 space-y-2">
        {sidebarItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href

          return (
            <Link key={item.href} href={item.href} className={`sidebar-item ${isActive ? "active" : ""}`}>
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
              {isActive && <div className="ml-auto w-2 h-2 bg-purple-400 rounded-full animate-pulse" />}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
