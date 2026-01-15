"use client"

import React, { forwardRef, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { hapticSelection } from '@/lib/haptics'
import { Search, X } from 'lucide-react'

interface IOSInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  icon?: React.ReactNode
  clearable?: boolean
  onClear?: () => void
}

export const IOSInput = forwardRef<HTMLInputElement, IOSInputProps>(
  ({ label, error, hint, icon, clearable, onClear, className, onChange, value, ...props }, ref) => {
    const [isFocused, setIsFocused] = useState(false)
    const hasValue = value !== undefined && value !== ''

    const handleFocus = useCallback(() => {
      setIsFocused(true)
      hapticSelection()
    }, [])

    const handleBlur = useCallback(() => {
      setIsFocused(false)
    }, [])

    const handleClear = useCallback(() => {
      hapticSelection()
      onClear?.()
    }, [onClear])

    return (
      <div className="w-full">
        {label && (
          <label className="block text-[13px] font-medium text-white/60 mb-1.5 pl-1">
            {label}
          </label>
        )}
        
        <div className="relative">
          {icon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40">
              {icon}
            </div>
          )}
          
          <input
            ref={ref}
            value={value}
            onChange={onChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            className={cn(
              // Base styles
              'w-full bg-white/10 text-white placeholder:text-white/30',
              'border border-white/10 rounded-xl',
              'text-[17px] leading-tight',
              // Sizing - 44pt minimum touch target
              'h-[50px] px-4',
              icon && 'pl-11',
              clearable && hasValue && 'pr-11',
              // Focus state
              'outline-none transition-all duration-200',
              isFocused && 'border-cyan-500/50 bg-white/[0.12] ring-2 ring-cyan-500/20',
              // Error state
              error && 'border-red-500/50 bg-red-500/5',
              className
            )}
            {...props}
          />
          
          {clearable && hasValue && (
            <motion.button
              type="button"
              onClick={handleClear}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white/20 flex items-center justify-center"
              whileTap={{ scale: 0.9 }}
            >
              <X className="w-3.5 h-3.5 text-white/60" />
            </motion.button>
          )}
        </div>
        
        {(error || hint) && (
          <p className={cn(
            'text-[13px] mt-1.5 pl-1',
            error ? 'text-red-400' : 'text-white/40'
          )}>
            {error || hint}
          </p>
        )}
      </div>
    )
  }
)

IOSInput.displayName = 'IOSInput'

interface IOSSearchBarProps extends Omit<IOSInputProps, 'icon'> {
  onSearch?: (value: string) => void
}

export const IOSSearchBar = forwardRef<HTMLInputElement, IOSSearchBarProps>(
  ({ className, onSearch, onChange, value, ...props }, ref) => {
    const [localValue, setLocalValue] = useState(value || '')

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setLocalValue(e.target.value)
      onChange?.(e)
    }

    const handleClear = () => {
      setLocalValue('')
      onSearch?.('')
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        onSearch?.(localValue as string)
      }
    }

    return (
      <div className={cn('relative', className)}>
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
        <input
          ref={ref}
          value={localValue}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Search"
          className={cn(
            'w-full h-[36px] bg-white/10 text-white placeholder:text-white/40',
            'rounded-lg text-[17px] pl-10 pr-4',
            'border-none outline-none',
            'focus:bg-white/[0.15] transition-colors'
          )}
          {...props}
        />
        {localValue && (
          <motion.button
            type="button"
            onClick={handleClear}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white/30 flex items-center justify-center"
            whileTap={{ scale: 0.9 }}
          >
            <X className="w-3 h-3 text-white" />
          </motion.button>
        )}
      </div>
    )
  }
)

IOSSearchBar.displayName = 'IOSSearchBar'

interface IOSTextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  hint?: string
}

export const IOSTextArea = forwardRef<HTMLTextAreaElement, IOSTextAreaProps>(
  ({ label, error, hint, className, ...props }, ref) => {
    const [isFocused, setIsFocused] = useState(false)

    return (
      <div className="w-full">
        {label && (
          <label className="block text-[13px] font-medium text-white/60 mb-1.5 pl-1">
            {label}
          </label>
        )}
        
        <textarea
          ref={ref}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className={cn(
            'w-full bg-white/10 text-white placeholder:text-white/30',
            'border border-white/10 rounded-xl',
            'text-[17px] leading-relaxed',
            'min-h-[120px] p-4 resize-none',
            'outline-none transition-all duration-200',
            isFocused && 'border-cyan-500/50 bg-white/[0.12] ring-2 ring-cyan-500/20',
            error && 'border-red-500/50 bg-red-500/5',
            className
          )}
          {...props}
        />
        
        {(error || hint) && (
          <p className={cn(
            'text-[13px] mt-1.5 pl-1',
            error ? 'text-red-400' : 'text-white/40'
          )}>
            {error || hint}
          </p>
        )}
      </div>
    )
  }
)

IOSTextArea.displayName = 'IOSTextArea'

export default IOSInput
