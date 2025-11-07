'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

export function StatusIndicator() {
  const [isMockMode, setIsMockMode] = useState(false)

  useEffect(() => {
    // Check if we're in mock mode
    const mockMode = process.env.NEXT_PUBLIC_MOCK_MODE === 'true' || !process.env.NEXT_PUBLIC_API_URL
    setIsMockMode(mockMode)
  }, [])

  if (!isMockMode) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed top-4 right-4 z-50"
    >
      <div className="glass noise rounded-lg px-3 py-2 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />
          <span className="text-muted-foreground">Demo Mode</span>
        </div>
      </div>
    </motion.div>
  )
}
