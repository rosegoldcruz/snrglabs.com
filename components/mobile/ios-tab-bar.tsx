"use client"

import React, { useCallback } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { hapticSelection } from '@/lib/haptics'
import {
  Sparkles,
  Image,
  AudioWaveform,
  Code2,
  Megaphone,
  Cpu,
  User,
} from 'lucide-react'

interface TabItem {
  id: string
  label: string
  href: string
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>
}

const tabItems: TabItem[] = [
  { id: 'studio', label: 'Studio', href: '/app/studio', icon: Sparkles },
  { id: 'image', label: 'Image', href: '/app/image', icon: Image },
  { id: 'audio', label: 'Audio', href: '/app/audio', icon: AudioWaveform },
  { id: 'code', label: 'Code', href: '/app/code', icon: Code2 },
  { id: 'marketing', label: 'Marketing', href: '/app/marketing', icon: Megaphone },
  { id: 'agents', label: 'Agents', href: '/app/agents', icon: Cpu },
  { id: 'account', label: 'Account', href: '/app/account', icon: User },
]

interface IOSTabBarProps {
  className?: string
}

export function IOSTabBar({ className }: IOSTabBarProps) {
  const pathname = usePathname()

  const handleTabPress = useCallback(() => {
    hapticSelection()
  }, [])

  return (
    <nav
      className={cn(
        'fixed bottom-0 left-0 right-0 z-50',
        'bg-black/80 backdrop-blur-xl border-t border-white/10',
        'pt-1 pb-[calc(env(safe-area-inset-bottom)+6px)]',
        'px-2 overflow-visible',
        className
      )}
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="flex items-stretch justify-between gap-1 min-h-[49px]">
        {tabItems.map((tab) => {
          const isActive = pathname === tab.href || pathname?.startsWith(`${tab.href}/`)
          const Icon = tab.icon

          return (
            <Link
              key={tab.id}
              href={tab.href}
              onClick={handleTabPress}
              className={cn(
                'flex flex-1 flex-col items-center justify-center gap-1',
                'min-w-[44px] min-h-[44px] w-full',
                'px-1 py-1.5 rounded-lg transition-colors duration-150',
                'no-underline outline-none',
                'focus-visible:ring-2 focus-visible:ring-cyan-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-black',
                isActive
                  ? 'text-cyan-400 bg-cyan-400/10'
                  : 'text-white/60 hover:text-white/80'
              )}
              aria-current={isActive ? 'page' : undefined}
              aria-label={tab.label}
            >
              <Icon
                className="w-[22px] h-[22px] text-current"
                strokeWidth={isActive ? 2 : 1.5}
              />
              <span className="text-[10px] font-medium leading-[12px] tracking-tight text-current">
                {tab.label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

export default IOSTabBar
