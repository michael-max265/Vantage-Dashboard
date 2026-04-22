// ─────────────────────────────────────────────────────────────────────────────
// useChartSync.ts — Bridges Recharts onMouseMove → Zustand shared pointer
// ─────────────────────────────────────────────────────────────────────────────

import { useCallback, useRef } from 'react'
import { useStore } from '@/store'

export function useChartSync() {
  const setHoveredTimestamp = useStore((s) => s.setHoveredTimestamp)
  const rafIdRef = useRef<number | null>(null)

  const onChartMouseMove = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (state: any) => {
      if (rafIdRef.current !== null) return

      rafIdRef.current = requestAnimationFrame(() => {
        if (state.isTooltipActive && state.activePayload && state.activePayload.length > 0) {
          const payload = state.activePayload[0].payload as {
            timestamp: number
            price: number
          }
          setHoveredTimestamp(payload.timestamp, payload.price)
        }
        rafIdRef.current = null
      })
    },
    [setHoveredTimestamp],
  )

  const onChartMouseLeave = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current)
      rafIdRef.current = null
    }
    setHoveredTimestamp(null, null)
  }, [setHoveredTimestamp])

  return { onChartMouseMove, onChartMouseLeave }
}
