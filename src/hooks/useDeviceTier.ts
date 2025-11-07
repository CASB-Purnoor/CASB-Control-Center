import { useEffect, useState } from 'react'

export type DeviceTier = 'low' | 'medium' | 'high'

export function useDeviceTier(): DeviceTier {
  const [deviceTier, setDeviceTier] = useState<DeviceTier>('medium')

  useEffect(() => {
    const getDeviceTier = (): DeviceTier => {
      // Check hardware concurrency (CPU cores)
      const cores = navigator.hardwareConcurrency || 2
      
      // Check memory (if available)
      const memory = (navigator as any).deviceMemory || 4
      
      // Check for high-end indicators
      const hasHighCores = cores >= 8
      const hasHighMemory = memory >= 8
      const hasWebGL2 = !!document.createElement('canvas').getContext('webgl2')
      
      // Check for low-end indicators
      const hasLowCores = cores <= 2
      const hasLowMemory = memory <= 2
      const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
      
      if (hasHighCores && hasHighMemory && hasWebGL2 && !isMobile) {
        return 'high'
      }
      
      if (hasLowCores || hasLowMemory || isMobile) {
        return 'low'
      }
      
      return 'medium'
    }

    setDeviceTier(getDeviceTier())
  }, [])

  return deviceTier
}
