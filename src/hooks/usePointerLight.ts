import { useEffect, useState, useCallback } from 'react'
import { throttle } from '@/lib/utils'

export interface PointerPosition {
  x: number
  y: number
}

export function usePointerLight() {
  const [pointerPosition, setPointerPosition] = useState<PointerPosition>({ x: 0, y: 0 })
  const [isVisible, setIsVisible] = useState(false)

  const updatePointerPosition = useCallback(
    throttle((event: MouseEvent) => {
      setPointerPosition({
        x: event.clientX,
        y: event.clientY,
      })
      setIsVisible(true)
    }, 16), // ~60fps
    []
  )

  const handleMouseLeave = useCallback(() => {
    setIsVisible(false)
  }, [])

  useEffect(() => {
    document.addEventListener('mousemove', updatePointerPosition)
    document.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      document.removeEventListener('mousemove', updatePointerPosition)
      document.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [updatePointerPosition, handleMouseLeave])

  return {
    pointerPosition,
    isVisible,
  }
}
