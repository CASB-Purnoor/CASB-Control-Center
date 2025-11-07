'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface GooeyIndicatorProps {
  activeIndex: number
  totalItems: number
  className?: string
}

export function GooeyIndicator({ activeIndex, totalItems, className }: GooeyIndicatorProps) {
  return (
    <div className={cn('relative flex items-center gap-2', className)}>
      {Array.from({ length: totalItems }).map((_, index) => (
        <motion.div
          key={index}
          className={cn(
            'h-1 rounded-full transition-colors duration-300',
            index === activeIndex 
              ? 'bg-gradient-to-r from-blue-500 to-purple-500' 
              : 'bg-muted-foreground/30'
          )}
          initial={{ width: 8 }}
          animate={{ 
            width: index === activeIndex ? 24 : 8,
            scale: index === activeIndex ? 1.2 : 1
          }}
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 30,
            duration: 0.3
          }}
        />
      ))}
    </div>
  )
}
