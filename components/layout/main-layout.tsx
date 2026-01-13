"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  IconHome,
  IconVideo,
  IconPhoto,
  IconMusic,
  IconCode,
  IconSpeakerphone,
  IconChartBar,
  IconRobot,
  IconUser,
  IconMenu2,
  IconX,
} from "@tabler/icons-react"
import { cn } from "@/lib/utils"

const sidebarItems = [
  { href: "/", label: "Back to Home", icon: IconHome },
  { href: "/studio", label: "Studio", icon: IconVideo, badge: true },
  { href: "/image", label: "Image", icon: IconPhoto },
  { href: "/audio", label: "Audio", icon: IconMusic },
  { href: "/code", label: "Code", icon: IconCode },
  { href: "/marketing", label: "Marketing", icon: IconSpeakerphone },
  { href: "/analytics", label: "Analytics", icon: IconChartBar },
  { href: "/agents", label: "Agents", icon: IconRobot },
  { href: "/account", label: "Account", icon: IconUser },
]

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()

  return (
    <div className="min-h-screen bg-black text-white flex">
      {/* Desktop Sidebar */}
      <motion.div
        className="h-screen hidden md:flex md:flex-col bg-neutral-900 border-r border-white/10 shrink-0 fixed left-0 top-0 z-40"
        animate={{
          width: open ? 280 : 68,
        }}
        transition={{
          duration: 0.3,
          ease: "easeInOut",
        }}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
      >
        <div className="flex flex-1 flex-col justify-between px-3 py-4 overflow-hidden">
          <div className="flex flex-col gap-1">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 py-3 px-2 mb-2">
              <div className="relative h-9 w-9 shrink-0">
                <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-cyan-400 to-cyan-600 opacity-20" />
                <div className="absolute inset-0.5 rounded-lg bg-black flex items-center justify-center">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-5 w-5 text-cyan-400"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <circle cx="12" cy="12" r="3" />
                    <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
                    <path d="M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                  </svg>
                </div>
              </div>
              <motion.div
                animate={{
                  opacity: open ? 1 : 0,
                  display: open ? "flex" : "none",
                }}
                className="flex-col whitespace-pre"
              >
                <span className="text-lg font-bold text-cyan-400">AEON</span>
                <span className="text-xs text-neutral-500">by SNRG Labs</span>
              </motion.div>
            </Link>

            {/* Credits Badge */}
            <div className="mx-1 mb-4">
              <div className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-pink-500/20 to-orange-500/20 border border-pink-500/30 px-3 py-2.5">
                <div className="h-9 w-9 shrink-0 rounded-full bg-gradient-to-br from-pink-500 to-orange-500 flex items-center justify-center">
                  <span className="text-sm font-bold text-white">⚡</span>
                </div>
                <motion.div
                  animate={{
                    opacity: open ? 1 : 0,
                    display: open ? "flex" : "none",
                  }}
                  className="flex-col whitespace-pre"
                >
                  <span className="text-lg font-bold text-white">1,247</span>
                  <span className="text-xs text-neutral-400">$ Credits</span>
                </motion.div>
              </div>
            </div>

            {/* Navigation Links */}
            {sidebarItems.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 py-2.5 px-2.5 rounded-lg transition-colors group",
                    isActive
                      ? "bg-cyan-500/10 text-cyan-400"
                      : "text-neutral-400 hover:bg-white/5 hover:text-white"
                  )}
                >
                  <div className="relative shrink-0">
                    <item.icon className="h-5 w-5" />
                    {item.badge && (
                      <div className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-cyan-400" />
                    )}
                  </div>
                  <motion.span
                    animate={{
                      opacity: open ? 1 : 0,
                      display: open ? "inline-block" : "none",
                    }}
                    className="text-sm font-medium whitespace-pre group-hover:translate-x-1 transition-transform duration-150"
                  >
                    {item.label}
                  </motion.span>
                </Link>
              )
            })}
          </div>

          {/* Footer */}
          <motion.div
            animate={{
              opacity: open ? 1 : 0,
              display: open ? "block" : "none",
            }}
            className="px-2 py-2"
          >
            <span className="text-xs text-neutral-500 whitespace-pre">
              AEON v2.0 — SNRG Labs
            </span>
          </motion.div>
        </div>
      </motion.div>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 h-14 bg-neutral-900 border-b border-white/10 flex items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="relative h-8 w-8">
            <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-cyan-400 to-cyan-600 opacity-20" />
            <div className="absolute inset-0.5 rounded-lg bg-black flex items-center justify-center">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4 text-cyan-400"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <circle cx="12" cy="12" r="3" />
                <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
              </svg>
            </div>
          </div>
          <span className="text-lg font-bold text-cyan-400">AEON</span>
        </Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 text-neutral-400 hover:text-white"
        >
          {mobileOpen ? <IconX className="h-6 w-6" /> : <IconMenu2 className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 md:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="fixed left-0 top-0 bottom-0 w-72 bg-neutral-900 border-r border-white/10 z-50 md:hidden flex flex-col p-4"
            >
              <div className="flex items-center justify-between mb-6">
                <Link href="/" className="flex items-center gap-2">
                  <div className="relative h-8 w-8">
                    <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-cyan-400 to-cyan-600 opacity-20" />
                    <div className="absolute inset-0.5 rounded-lg bg-black flex items-center justify-center">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        className="h-4 w-4 text-cyan-400"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      >
                        <circle cx="12" cy="12" r="3" />
                        <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
                      </svg>
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-lg font-bold text-cyan-400">AEON</span>
                    <span className="text-xs text-neutral-500">by SNRG Labs</span>
                  </div>
                </Link>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-2 text-neutral-400 hover:text-white"
                >
                  <IconX className="h-5 w-5" />
                </button>
              </div>

              {/* Mobile Credits */}
              <div className="mb-6">
                <div className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-pink-500/20 to-orange-500/20 border border-pink-500/30 px-3 py-2.5">
                  <div className="h-9 w-9 shrink-0 rounded-full bg-gradient-to-br from-pink-500 to-orange-500 flex items-center justify-center">
                    <span className="text-sm font-bold text-white">⚡</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-lg font-bold text-white">1,247</span>
                    <span className="text-xs text-neutral-400">$ Credits</span>
                  </div>
                </div>
              </div>

              {/* Mobile Navigation */}
              <nav className="flex-1 flex flex-col gap-1">
                {sidebarItems.map((item) => {
                  const isActive = pathname === item.href
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center gap-3 py-2.5 px-3 rounded-lg transition-colors",
                        isActive
                          ? "bg-cyan-500/10 text-cyan-400"
                          : "text-neutral-400 hover:bg-white/5 hover:text-white"
                      )}
                    >
                      <div className="relative">
                        <item.icon className="h-5 w-5" />
                        {item.badge && (
                          <div className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-cyan-400" />
                        )}
                      </div>
                      <span className="text-sm font-medium">{item.label}</span>
                    </Link>
                  )
                })}
              </nav>

              {/* Mobile Footer */}
              <div className="pt-4 border-t border-white/10">
                <span className="text-xs text-neutral-500">AEON v2.0 — SNRG Labs</span>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 md:ml-[68px] pt-14 md:pt-0 overflow-auto">
        {children}
      </main>
    </div>
  )
}
