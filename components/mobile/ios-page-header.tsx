"use client"

import React from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { iosMotion } from '@/lib/ios-design-system'
import { ChevronLeft } from 'lucide-react'
import { hapticPress } from '@/lib/haptics'

interface IOSPageHeaderProps {
  title: string
  subtitle?: string
  largeTitle?: boolean
  backButton?: boolean
  onBack?: () => void
  rightAction?: React.ReactNode
  className?: string
}

export function IOSPageHeader({
  title,
  subtitle,
  largeTitle = true,
  backButton = false,
  onBack,
  rightAction,
  className,
}: IOSPageHeaderProps) {
  const handleBack = () => {
    hapticPress()
    onBack?.()
  }

  return (
    <motion.header
      className={cn(
        'sticky top-0 z-40',
        'bg-black/80 backdrop-blur-xl',
        'border-b border-white/5',
        'pt-[env(safe-area-inset-top)]',
        className
      )}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={iosMotion.spring.responsive}
    >
      {/* Navigation bar - 44pt height */}
      <div className="flex items-center justify-between h-[44px] px-4">
        {/* Left side */}
        <div className="flex items-center min-w-[60px]">
          {backButton && (
            <motion.button
              onClick={handleBack}
              className="flex items-center gap-0.5 -ml-2 min-w-[44px] min-h-[44px] text-cyan-400"
              whileTap={iosMotion.pressScale}
            >
              <ChevronLeft className="w-6 h-6" strokeWidth={2.5} />
              <span className="text-[17px]">Back</span>
            </motion.button>
          )}
        </div>

        {/* Center - compact title when large title is shown */}
        {!largeTitle && (
          <motion.h1
            className="text-[17px] font-semibold text-white truncate max-w-[200px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {title}
          </motion.h1>
        )}

        {/* Right side */}
        <div className="flex items-center justify-end min-w-[60px]">
          {rightAction}
        </div>
      </div>

      {/* Large title section */}
      {largeTitle && (
        <motion.div
          className="px-4 pb-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...iosMotion.spring.responsive, delay: 0.05 }}
        >
          <h1 className="text-[34px] font-bold text-white tracking-tight leading-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-[15px] text-white/50 mt-0.5">
              {subtitle}
            </p>
          )}
        </motion.div>
      )}
    </motion.header>
  )
}

interface IOSSectionHeaderProps {
  title: string
  action?: React.ReactNode
  className?: string
}

export function IOSSectionHeader({
  title,
  action,
  className,
}: IOSSectionHeaderProps) {
  return (
    <div className={cn(
      'flex items-center justify-between px-4 py-2',
      className
    )}>
      <h2 className="text-[13px] font-semibold text-white/50 uppercase tracking-wide">
        {title}
      </h2>
      {action}
    </div>
  )
}

export default IOSPageHeader
