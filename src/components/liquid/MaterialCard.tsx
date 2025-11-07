'use client'

import { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

interface MaterialCardProps {
  children: ReactNode
  className?: string
  hover?: boolean
  tilt?: boolean
  onClick?: () => void
}

export function MaterialCard({ 
  children, 
  className, 
  hover = true, 
  tilt = true,
  onClick 
}: MaterialCardProps) {
  const prefersReducedMotion = usePrefersReducedMotion()

  return (
    <motion.div
      className={cn(
        'glass noise relative rounded-lg p-6',
        hover && 'cursor-pointer',
        className
      )}
      onClick={onClick}
      whileHover={!prefersReducedMotion && hover ? {
        y: -2,
        scale: 1.02,
        transition: { type: "spring", stiffness: 300, damping: 30 }
      } : {}}
      whileTap={!prefersReducedMotion && hover ? {
        y: 0,
        scale: 0.98
      } : {}}
      style={!prefersReducedMotion && tilt ? {
        transformStyle: 'preserve-3d'
      } : {}}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 30,
        duration: 0.2
      }}
    >
      {children}
    </motion.div>
  )
}
