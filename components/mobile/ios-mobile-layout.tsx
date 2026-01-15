"use client"

import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { iosMotion } from '@/lib/ios-design-system'
import { IOSTabBar } from './ios-tab-bar'

interface IOSMobileLayoutProps {
  children: React.ReactNode
  className?: string
  hideTabBar?: boolean
  showHeader?: boolean
  header?: React.ReactNode
}

export function IOSMobileLayout({
  children,
  className,
  hideTabBar = false,
  showHeader = false,
  header,
}: IOSMobileLayoutProps) {
  const pathname = usePathname()

  return (
    <div className={cn(
      'min-h-screen bg-black text-white',
      'flex flex-col',
      className
    )}>
      {/* Optional header slot */}
      {showHeader && header}

      {/* Main content area with page transitions */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          key={pathname}
          className={cn(
            'flex-1 overflow-x-hidden',
            // Safe area padding
            'pt-[env(safe-area-inset-top)]',
            // Bottom padding for tab bar
            !hideTabBar && 'pb-[calc(49px+env(safe-area-inset-bottom)+16px)]'
          )}
          initial={iosMotion.pageTransition.initial}
          animate={iosMotion.pageTransition.animate}
          exit={iosMotion.pageTransition.exit}
          transition={iosMotion.pageTransition.transition}
        >
          {children}
        </motion.main>
      </AnimatePresence>

      {/* iOS Tab Bar */}
      {!hideTabBar && <IOSTabBar />}
    </div>
  )
}

interface IOSScrollViewProps {
  children: React.ReactNode
  className?: string
  onScroll?: (scrollTop: number) => void
}

export function IOSScrollView({
  children,
  className,
  onScroll,
}: IOSScrollViewProps) {
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    onScroll?.(e.currentTarget.scrollTop)
  }

  return (
    <div
      className={cn(
        'flex-1 overflow-y-auto overscroll-contain',
        '-webkit-overflow-scrolling-touch',
        'scroll-smooth',
        className
      )}
      onScroll={handleScroll}
    >
      {children}
    </div>
  )
}

interface IOSPageContainerProps {
  children: React.ReactNode
  className?: string
  fullBleed?: boolean
}

export function IOSPageContainer({
  children,
  className,
  fullBleed = false,
}: IOSPageContainerProps) {
  return (
    <div className={cn(
      'min-h-full',
      !fullBleed && 'px-4',
      className
    )}>
      {children}
    </div>
  )
}

interface IOSPullToRefreshProps {
  children: React.ReactNode
  onRefresh: () => Promise<void>
  className?: string
}

export function IOSPullToRefresh({
  children,
  onRefresh,
  className,
}: IOSPullToRefreshProps) {
  const [isRefreshing, setIsRefreshing] = React.useState(false)
  const [pullDistance, setPullDistance] = React.useState(0)
  const startY = React.useRef(0)
  const threshold = 80

  const handleTouchStart = (e: React.TouchEvent) => {
    startY.current = e.touches[0].clientY
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    const currentY = e.touches[0].clientY
    const distance = currentY - startY.current
    if (distance > 0 && !isRefreshing) {
      setPullDistance(Math.min(distance * 0.5, threshold * 1.5))
    }
  }

  const handleTouchEnd = async () => {
    if (pullDistance >= threshold && !isRefreshing) {
      setIsRefreshing(true)
      await onRefresh()
      setIsRefreshing(false)
    }
    setPullDistance(0)
  }

  return (
    <div
      className={cn('relative', className)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Refresh indicator */}
      <motion.div
        className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center"
        style={{ top: -40 }}
        animate={{ 
          y: pullDistance,
          opacity: pullDistance / threshold,
          rotate: isRefreshing ? 360 : (pullDistance / threshold) * 180
        }}
        transition={isRefreshing ? { repeat: Infinity, duration: 1, ease: 'linear' } : { duration: 0.1 }}
      >
        <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full" />
      </motion.div>

      {/* Content */}
      <motion.div
        animate={{ y: isRefreshing ? 40 : 0 }}
        transition={iosMotion.spring.responsive}
      >
        {children}
      </motion.div>
    </div>
  )
}

export default IOSMobileLayout
