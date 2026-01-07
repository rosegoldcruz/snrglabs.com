"use client"

import { Bell, Settings, Gem } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function TopBar() {
  const credits = 1247 // This would come from your state/API

  return (
    <div className="h-16 bg-black/90 backdrop-blur-sm border-b border-gray-800 fixed top-0 right-0 left-64 z-30">
      <div className="flex items-center justify-between h-full px-6">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-semibold text-gray-300">Welcome back, Creator</h1>
        </div>

        <div className="flex items-center gap-4">
          {/* Credits Display */}
          <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-yellow-600/20 to-orange-600/20 border border-yellow-500/30 rounded-lg">
            <Gem className="w-4 h-4 text-yellow-400" />
            <span className="font-semibold text-yellow-300">{credits.toLocaleString()}</span>
            <span className="text-xs text-yellow-400/70">credits</span>
          </div>

          {/* Notifications */}
          <Button variant="ghost" size="sm" className="relative">
            <Bell className="w-5 h-5" />
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
          </Button>

          {/* Settings */}
          <Button variant="ghost" size="sm">
            <Settings className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  )
}
