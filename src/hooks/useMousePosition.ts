// ─────────────────────────────────────────────────────────────────────────────
// useMousePosition.ts — RAF-throttled mouse position tracker
// ─────────────────────────────────────────────────────────────────────────────

import { useCallback, useEffect, useRef, useState } from 'react'

export interface MousePosition {
  x: number
  y: number
}

export function useMousePosition(): MousePosition {
  const [position, setPosition] = useState<MousePosition>({ x: 0, y: 0 })
  const rafIdRef = useRef<number | null>(null)

  const handleMove = useCallback((e: MouseEvent) => {
    if (rafIdRef.current !== null) return // Throttle: skip if frame pending

    rafIdRef.current = requestAnimationFrame(() => {
      setPosition({ x: e.clientX, y: e.clientY })
      rafIdRef.current = null
    })
  }, [])

  useEffect(() => {
    window.addEventListener('mousemove', handleMove, { passive: true })
    return () => {
      window.removeEventListener('mousemove', handleMove)
      if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current)
    }
  }, [handleMove])

  return position
}
