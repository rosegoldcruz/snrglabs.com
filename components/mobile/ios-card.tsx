"use client"

import React from 'react'
import { motion, type HTMLMotionProps } from 'framer-motion'
import { cn } from '@/lib/utils'
import { hapticPress } from '@/lib/haptics'
import { iosMotion } from '@/lib/ios-design-system'

type CardVariant = 'default' | 'elevated' | 'inset' | 'grouped'

interface IOSCardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: React.ReactNode
  variant?: CardVariant
  interactive?: boolean
  haptic?: boolean
  header?: React.ReactNode
  footer?: React.ReactNode
}

const variantStyles: Record<CardVariant, string> = {
  default: cn(
    'bg-white/5 backdrop-blur-xl',
    'border border-white/10',
    'rounded-2xl'
  ),
  elevated: cn(
    'bg-neutral-900/90 backdrop-blur-xl',
    'border border-white/10',
    'rounded-2xl',
    'shadow-lg shadow-black/20'
  ),
  inset: cn(
    'bg-white/[0.03]',
    'border border-white/5',
    'rounded-xl'
  ),
  grouped: cn(
    'bg-neutral-900/60 backdrop-blur-xl',
    'rounded-2xl overflow-hidden',
    'divide-y divide-white/5'
  ),
}

export function IOSCard({
  children,
  variant = 'default',
  interactive = false,
  haptic = true,
  header,
  footer,
  className,
  onClick,
  ...props
}: IOSCardProps) {
  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (interactive && haptic) {
      hapticPress()
    }
    onClick?.(e)
  }

  return (
    <motion.div
      className={cn(
        variantStyles[variant],
        interactive && 'cursor-pointer active:scale-[0.98] transition-transform',
        className
      )}
      onClick={handleClick}
      whileTap={interactive ? iosMotion.pressScale : undefined}
      transition={iosMotion.spring.responsive}
      {...props}
    >
      {header && (
        <div className="px-4 py-3 border-b border-white/5">
          {header}
        </div>
      )}
      
      <div className="p-4">
        {children}
      </div>
      
      {footer && (
        <div className="px-4 py-3 border-t border-white/5 bg-white/[0.02]">
          {footer}
        </div>
      )}
    </motion.div>
  )
}

interface IOSCardHeaderProps {
  title: string
  subtitle?: string
  icon?: React.ReactNode
  action?: React.ReactNode
  className?: string
}

export function IOSCardHeader({
  title,
  subtitle,
  icon,
  action,
  className,
}: IOSCardHeaderProps) {
  return (
    <div className={cn('flex items-center justify-between', className)}>
      <div className="flex items-center gap-3">
        {icon && (
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center">
            {icon}
          </div>
        )}
        <div>
          <h3 className="text-[17px] font-semibold text-white leading-tight">
            {title}
          </h3>
          {subtitle && (
            <p className="text-[13px] text-white/50 mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {action}
    </div>
  )
}

interface IOSListItemProps {
  children: React.ReactNode
  icon?: React.ReactNode
  accessory?: React.ReactNode
  destructive?: boolean
  interactive?: boolean
  onClick?: () => void
  className?: string
}

export function IOSListItem({
  children,
  icon,
  accessory,
  destructive = false,
  interactive = true,
  onClick,
  className,
}: IOSListItemProps) {
  const handleClick = () => {
    if (interactive) {
      hapticPress()
      onClick?.()
    }
  }

  return (
    <motion.div
      className={cn(
        'flex items-center gap-3 px-4 py-3',
        'min-h-[44px]',
        interactive && 'cursor-pointer active:bg-white/5',
        className
      )}
      onClick={handleClick}
      whileTap={interactive ? { backgroundColor: 'rgba(255,255,255,0.05)' } : undefined}
    >
      {icon && (
        <div className={cn(
          'w-7 h-7 rounded-lg flex items-center justify-center',
          destructive ? 'bg-red-500/20' : 'bg-cyan-500/20'
        )}>
          <span className={destructive ? 'text-red-400' : 'text-cyan-400'}>
            {icon}
          </span>
        </div>
      )}
      
      <div className={cn(
        'flex-1 text-[17px]',
        destructive ? 'text-red-400' : 'text-white'
      )}>
        {children}
      </div>
      
      {accessory}
    </motion.div>
  )
}

export default IOSCard
