"use client"

import React, { useCallback } from 'react'
import { motion, type HTMLMotionProps } from 'framer-motion'
import { cn } from '@/lib/utils'
import { hapticPress } from '@/lib/haptics'
import { iosMotion } from '@/lib/ios-design-system'
import { Loader2 } from 'lucide-react'

type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'destructive' | 'success' | 'ghost' | 'outline'
type ButtonSize = 'sm' | 'md' | 'lg' | 'xl'

interface IOSButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children: React.ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  loading?: boolean
  disabled?: boolean
  icon?: React.ReactNode
  iconPosition?: 'left' | 'right'
  haptic?: boolean
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: cn(
    'bg-cyan-500 text-white',
    'active:bg-cyan-600',
    'disabled:bg-cyan-500/50 disabled:text-white/50'
  ),
  secondary: cn(
    'bg-white/10 text-white',
    'active:bg-white/20',
    'disabled:bg-white/5 disabled:text-white/30'
  ),
  tertiary: cn(
    'bg-transparent text-cyan-400',
    'active:bg-cyan-400/10',
    'disabled:text-cyan-400/30'
  ),
  destructive: cn(
    'bg-red-500 text-white',
    'active:bg-red-600',
    'disabled:bg-red-500/50 disabled:text-white/50'
  ),
  success: cn(
    'bg-emerald-500 text-white',
    'active:bg-emerald-600',
    'disabled:bg-emerald-500/50 disabled:text-white/50'
  ),
  ghost: cn(
    'bg-transparent text-white/70',
    'active:bg-white/10',
    'disabled:text-white/30'
  ),
  outline: cn(
    'bg-transparent text-cyan-400 border border-cyan-400/50',
    'active:bg-cyan-400/10 active:border-cyan-400',
    'disabled:border-cyan-400/20 disabled:text-cyan-400/30'
  ),
}

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-[13px] rounded-lg gap-1.5',
  md: 'h-11 px-4 text-[15px] rounded-xl gap-2',
  lg: 'h-[50px] px-5 text-[17px] rounded-xl gap-2.5',
  xl: 'h-14 px-6 text-[17px] rounded-2xl gap-3',
}

const iconSizeMap: Record<ButtonSize, string> = {
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-5 h-5',
  xl: 'w-6 h-6',
}

export function IOSButton({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  disabled = false,
  icon,
  iconPosition = 'left',
  haptic = true,
  className,
  onClick,
  ...props
}: IOSButtonProps) {
  const isDisabled = disabled || loading

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      if (isDisabled) return
      
      if (haptic) {
        hapticPress()
      }
      
      onClick?.(e)
    },
    [isDisabled, haptic, onClick]
  )

  const iconElement = loading ? (
    <Loader2 className={cn(iconSizeMap[size], 'animate-spin')} />
  ) : icon ? (
    <span className={iconSizeMap[size]}>{icon}</span>
  ) : null

  return (
    <motion.button
      className={cn(
        // Base styles
        'relative inline-flex items-center justify-center',
        'font-semibold transition-colors duration-200',
        // Minimum touch target: 44x44pt
        'min-h-[44px] min-w-[44px]',
        // Variant and size
        variantStyles[variant],
        sizeStyles[size],
        // Full width
        fullWidth && 'w-full',
        // Disabled state
        isDisabled && 'pointer-events-none',
        // Focus styles
        'outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-black',
        className
      )}
      onClick={handleClick}
      disabled={isDisabled}
      whileTap={!isDisabled ? iosMotion.pressScale : undefined}
      transition={iosMotion.spring.responsive}
      {...props}
    >
      {/* Background highlight on press */}
      <motion.div
        className="absolute inset-0 rounded-inherit bg-white/10 opacity-0"
        whileTap={{ opacity: 1 }}
        transition={{ duration: 0.1 }}
      />
      
      {/* Content */}
      <span className="relative flex items-center justify-center gap-inherit">
        {iconPosition === 'left' && iconElement}
        <span className={loading ? 'opacity-70' : ''}>{children}</span>
        {iconPosition === 'right' && iconElement}
      </span>
    </motion.button>
  )
}

export default IOSButton
