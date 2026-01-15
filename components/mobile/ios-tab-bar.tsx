"use client"

import React, { useCallback } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { hapticSelection } from '@/lib/haptics'
import { iosMotion } from '@/lib/ios-design-system'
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
        // Fixed positioning with safe area
        'fixed bottom-0 left-0 right-0 z-50',
        // iOS tab bar styling
        'bg-black/80 backdrop-blur-xl',
        'border-t border-white/10',
        // Safe area padding
        'pb-[env(safe-area-inset-bottom)]',
        className
      )}
      role="navigation"
      aria-label="Main navigation"
    >
      {/* Frosted glass effect overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />
      
      <div className="relative flex items-center justify-around h-[49px] px-1">
        {tabItems.map((tab) => {
          const isActive = pathname === tab.href || pathname?.startsWith(`${tab.href}/`)
          const Icon = tab.icon

          return (
            <Link
              key={tab.id}
              href={tab.href}
              onClick={handleTabPress}
              className={cn(
                // Touch target: 44x44pt minimum
                'flex flex-col items-center justify-center',
                'min-w-[44px] min-h-[44px] w-full',
                'relative group',
                // Remove default link styles
                'no-underline outline-none',
                // Focus visible for accessibility
                'focus-visible:ring-2 focus-visible:ring-cyan-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-black rounded-lg'
              )}
              aria-current={isActive ? 'page' : undefined}
              aria-label={tab.label}
            >
              <motion.div
                className="flex flex-col items-center justify-center gap-0.5"
                whileTap={iosMotion.pressScale}
                transition={iosMotion.spring.responsive}
              >
                {/* Icon container with active indicator */}
                <div className="relative">
                  <Icon
                    className={cn(
                      'w-[22px] h-[22px] transition-colors duration-200',
                      isActive
                        ? 'text-cyan-400'
                        : 'text-white/50 group-hover:text-white/70'
                    )}
                    strokeWidth={isActive ? 2 : 1.5}
                  />
                  
                  {/* Active glow effect */}
                  {isActive && (
                    <motion.div
                      className="absolute inset-0 bg-cyan-400/30 blur-md rounded-full"
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1.5 }}
                      transition={iosMotion.spring.gentle}
                    />
                  )}
                </div>

                {/* Label */}
                <span
                  className={cn(
                    'text-[10px] font-medium transition-colors duration-200',
                    'leading-tight tracking-tight',
                    isActive
                      ? 'text-cyan-400'
                      : 'text-white/50 group-hover:text-white/70'
                  )}
                >
                  {tab.label}
                </span>
              </motion.div>

              {/* Background fill on active */}
              {isActive && (
                <motion.div
                  className="absolute inset-1 bg-cyan-400/10 rounded-lg -z-10"
                  layoutId="activeTab"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={iosMotion.spring.responsive}
                />
              )}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

export default IOSTabBar
