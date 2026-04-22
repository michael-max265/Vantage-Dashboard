// ─────────────────────────────────────────────────────────────────────────────
// store/index.ts — Combined Zustand store with slices pattern
// ─────────────────────────────────────────────────────────────────────────────

import { create } from 'zustand'
import { createPortfolioSlice, type PortfolioSlice } from './portfolioSlice'
import { createUISlice, type UISlice } from './uiSlice'

export type AppStore = PortfolioSlice & UISlice

export const useStore = create<AppStore>()((...args) => ({
  ...createPortfolioSlice(...args),
  ...createUISlice(...args),
}))

// ─────────────────────────────────────────────────────────────────────────────
// Computed selectors — memoized outside of the store via useMemo in components,
// but defined here as pure functions for reusability.
// ─────────────────────────────────────────────────────────────────────────────

import type { Asset } from './portfolioSlice'

export function selectTotalPortfolioValue(assets: Asset[]): number {
  return assets.reduce((sum, a) => sum + a.quantity * a.currentPrice, 0)
}

export function selectTotalDailyChange(assets: Asset[]): {
  absolute: number
  percent: number
} {
  const currentTotal = assets.reduce((s, a) => s + a.quantity * a.currentPrice, 0)
  const previousTotal = assets.reduce(
    (s, a) => s + a.quantity * (a.currentPrice - a.dailyChangeAbsolute),
    0,
  )
  const absolute = currentTotal - previousTotal
  const percent = previousTotal > 0 ? (absolute / previousTotal) * 100 : 0
  return { absolute, percent }
}
