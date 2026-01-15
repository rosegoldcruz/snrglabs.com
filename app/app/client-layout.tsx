"use client"

import type React from "react"
import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  Sidebar,
  SidebarBody,
  SidebarLink,
} from "@/components/ui/aceternity-sidebar"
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
  IconCreditCard,
  IconSettings,
  IconHelp,
} from "@tabler/icons-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useIsMobile } from "@/components/ui/use-mobile"
import { IOSTabBar } from "@/components/mobile/ios-tab-bar"
import { iosMotion } from "@/lib/ios-design-system"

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

const bottomItems = [
  { href: "/app/billing", label: "Billing", icon: IconCreditCard },
  { href: "/app/settings", label: "Settings", icon: IconSettings },
  { href: "/app/support", label: "Support", icon: IconHelp },
]

export default function ClientAppLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const pathname = usePathname()
  const isMobile = useIsMobile()

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400 mx-auto mb-4"></div>
          <p className="text-neutral-400">Loading...</p>
        </div>
      </div>
    )
  }

  // Mobile Layout with iOS Tab Bar
  if (isMobile) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col">
        {/* Mobile Header */}
        <header className="sticky top-0 z-40 bg-black/80 backdrop-blur-xl border-b border-white/5 pt-[env(safe-area-inset-top)]">
          <div className="flex items-center justify-between h-[44px] px-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="relative h-8 w-8">
                <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-cyan-400 to-cyan-600 opacity-20" />
                <div className="absolute inset-0.5 rounded-lg bg-black flex items-center justify-center">
                  <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 text-cyan-400" stroke="currentColor" strokeWidth="1.5">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
                  </svg>
                </div>
              </div>
              <span className="text-lg font-bold text-cyan-400">AEON</span>
            </Link>
            
            {/* Credits Badge Mobile */}
            <div className="flex items-center gap-2 bg-gradient-to-r from-pink-500/20 to-orange-500/20 border border-pink-500/30 rounded-full px-3 py-1.5">
              <span className="text-xs">⚡</span>
              <span className="text-sm font-semibold text-white">1,247</span>
            </div>
          </div>
        </header>

        {/* Main Content with Page Transitions */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.main
            key={pathname}
            className="flex-1 overflow-x-hidden pb-[calc(49px+env(safe-area-inset-bottom)+16px)]"
            initial={iosMotion.pageTransition.initial}
            animate={iosMotion.pageTransition.animate}
            exit={iosMotion.pageTransition.exit}
            transition={iosMotion.pageTransition.transition}
          >
            {children}
          </motion.main>
        </AnimatePresence>

        {/* iOS Tab Bar */}
        <IOSTabBar />
      </div>
    )
  }

  // Desktop Layout with Sidebar
  return (
    <div className="min-h-screen bg-black text-white flex">
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen}>
        <SidebarBody className="justify-between gap-6 border-r border-white/10">
          <div className="flex flex-1 flex-col overflow-x-hidden overflow-y-auto">
            {/* Logo */}
            <SidebarLogo open={sidebarOpen} />
            
            {/* Credits Badge */}
            <CreditsBadge open={sidebarOpen} />

            {/* Navigation Links */}
            <div className="mt-6 flex flex-col gap-1">
              {sidebarItems.map((item) => (
                <SidebarLink
                  key={item.href}
                  link={{
                    label: item.label,
                    href: item.href,
                    icon: (
                      <div className="relative">
                        <item.icon className="h-5 w-5 shrink-0" />
                        {item.badge && (
                          <div className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-cyan-400" />
                        )}
                      </div>
                    ),
                  }}
                  active={pathname === item.href}
                />
              ))}
            </div>
          </div>

          {/* Bottom Section */}
          <div className="flex flex-col gap-1">
            {bottomItems.map((item) => (
              <SidebarLink
                key={item.href}
                link={{
                  label: item.label,
                  href: item.href,
                  icon: <item.icon className="h-5 w-5 shrink-0" />,
                }}
                active={pathname === item.href}
              />
            ))}
            
            {/* User Profile */}
            <UserProfile open={sidebarOpen} />
          </div>
        </SidebarBody>
      </Sidebar>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}

function SidebarLogo({ open }: { open: boolean }) {
  return (
    <Link
      href="/"
      className="relative z-20 flex items-center gap-3 py-3 px-2"
    >
      {/* AEON Logo Icon */}
      <div className="relative h-8 w-8 shrink-0">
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
        initial={{ opacity: 0 }}
        animate={{ opacity: open ? 1 : 0 }}
        className="flex flex-col whitespace-pre"
      >
        <span className="text-lg font-bold text-cyan-400">AEON</span>
        <span className="text-xs text-neutral-500">by SNRG Labs</span>
      </motion.div>
    </Link>
  )
}

function CreditsBadge({ open }: { open: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mx-2 mt-4"
    >
      <div className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-pink-500/20 to-orange-500/20 border border-pink-500/30 px-3 py-2.5">
        <div className="h-8 w-8 shrink-0 rounded-full bg-gradient-to-br from-pink-500 to-orange-500 flex items-center justify-center">
          <span className="text-xs font-bold text-white">⚡</span>
        </div>
        <motion.div
          animate={{ 
            display: open ? "flex" : "none",
            opacity: open ? 1 : 0 
          }}
          className="flex flex-col whitespace-pre"
        >
          <span className="text-lg font-bold text-white">1,247</span>
          <span className="text-xs text-neutral-400">$ Credits</span>
        </motion.div>
      </div>
    </motion.div>
  )
}

function UserProfile({ open }: { open: boolean }) {
  return (
    <div className="mt-4 flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/5 transition-colors cursor-pointer">
      <Avatar className="h-8 w-8 shrink-0">
        <AvatarImage src="/placeholder.svg?height=32&width=32" alt="User" />
        <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white text-xs">
          DC
        </AvatarFallback>
      </Avatar>
      <motion.span
        animate={{ 
          display: open ? "inline-block" : "none",
          opacity: open ? 1 : 0 
        }}
        className="text-sm text-neutral-400 whitespace-pre"
      >
        AEON v2.0 — SNRG Labs
      </motion.span>
    </div>
  )
}
