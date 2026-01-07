"use client"

import type React from "react"
import GlassMobileNav from "./glass-mobile-nav"
import GlassMobileDrawer from "./glass-mobile-drawer"
import GlassSidebar from "./glass-sidebar"
import WarpBackground from "./warp-background"
import { useSidebarStore } from "@/lib/store"

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const { isCollapsed } = useSidebarStore()

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      <WarpBackground />

      {/* Glass Desktop Sidebar */}
      <GlassSidebar />

      {/* Glass Mobile Navigation */}
      <GlassMobileNav />
      <GlassMobileDrawer />

      {/* Main Content - Dynamic padding based on collapsed state */}
      <main
        className={`relative z-10 pt-24 pb-6 px-4 lg:pt-6 lg:pr-6 transition-all duration-300 ${
          isCollapsed ? "lg:pl-28" : "lg:pl-80"
        }`}
      >
        {children}
      </main>
    </div>
  )
}
