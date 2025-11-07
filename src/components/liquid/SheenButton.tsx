'use client'

import { ReactNode, forwardRef } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

interface SheenButtonProps {
  children: ReactNode
  variant?: 'default' | 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  className?: string
  disabled?: boolean
  onClick?: () => void
  type?: 'button' | 'submit' | 'reset'
}

export const SheenButton = forwardRef<HTMLButtonElement, SheenButtonProps>(
  ({ 
    children, 
    variant = 'default', 
    size = 'md', 
    className, 
    disabled = false,
    onClick,
    type = 'button',
    ...props 
  }, ref) => {
    const prefersReducedMotion = usePrefersReducedMotion()

    const variants = {
      default: 'bg-background text-foreground border border-border hover:bg-muted',
      primary: 'bg-gradient-to-r from-blue-600 to-purple-600 text-white border-0 hover:from-blue-700 hover:to-purple-700',
      secondary: 'bg-muted text-muted-foreground border border-border hover:bg-muted/80',
      ghost: 'text-foreground hover:bg-muted border-0'
    }

    const sizes = {
      sm: 'h-8 px-3 text-sm',
      md: 'h-10 px-4 text-sm',
      lg: 'h-12 px-6 text-base'
    }

    return (
      <motion.button
        ref={ref}
        type={type}
        disabled={disabled}
        onClick={onClick}
        className={cn(
          'liquid-button focus-glow relative inline-flex items-center justify-center rounded-md font-medium transition-colors',
          'disabled:pointer-events-none disabled:opacity-50',
          variants[variant],
          sizes[size],
          className
        )}
        whileHover={!prefersReducedMotion && !disabled ? {
          y: -1,
          transition: { type: "spring", stiffness: 400, damping: 25 }
        } : {}}
        whileTap={!prefersReducedMotion && !disabled ? {
          y: 0,
          scale: 0.98
        } : {}}
        transition={{
          type: "spring",
          stiffness: 400,
          damping: 25
        }}
        {...props}
      >
        {children}
      </motion.button>
    )
  }
)

SheenButton.displayName = 'SheenButton'
