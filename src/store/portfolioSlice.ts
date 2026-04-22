// ─────────────────────────────────────────────────────────────────────────────
// portfolioSlice.ts — Asset holdings + GBM-generated historical data
// ─────────────────────────────────────────────────────────────────────────────

import type { StateCreator } from 'zustand'
import type { AppStore } from './index'  // circular type import — safe, erased at runtime
import {
  ASSET_CONFIGS,
  generateGBM,
  calcDailyChange,
  type DataPoint,
} from '@/utils/math.utility'
import { formatCurrency } from '@/utils/format.utility'

export interface Asset {
  id: string
  symbol: string
  name: string
  quantity: number
  color: string
  history: DataPoint[]
  currentPrice: number
  dailyChangeAbsolute: number
  dailyChangePercent: number
}

export interface PortfolioSlice {
  assets: Asset[]
  isLoading: boolean
  isSimulationActive: boolean
  initializePortfolio: () => void
  toggleSimulation: () => void
}

let simulationTimer: ReturnType<typeof setTimeout> | null = null
// Throttle toasts to one per 5 s to avoid overwhelming the UI
let lastToastTime = 0
const TOAST_THROTTLE_MS = 5_000

export const createPortfolioSlice: StateCreator<
  AppStore,
  [],
  [],
  PortfolioSlice
> = (set, get) => ({
  assets: [],
  isLoading: true,
  isSimulationActive: false,

  initializePortfolio: () => {
    // Simulate async data fetching (e.g., from an API)
    setTimeout(() => {
      const assets: Asset[] = ASSET_CONFIGS.map((config, idx) => {
        const history = generateGBM(
          config.initialPrice,
          config.drift,
          config.volatility,
          365,
          idx + 42, // Unique seed per asset
        )
        const currentPrice = history[history.length - 1].price
        const { absolute, percent } = calcDailyChange(history)

        return {
          id: config.symbol.toLowerCase(),
          symbol: config.symbol,
          name: config.name,
          quantity: config.quantity,
          color: config.color,
          history,
          currentPrice,
          dailyChangeAbsolute: absolute,
          dailyChangePercent: percent,
        }
      })

      set({ assets, isLoading: false })
    }, 1200)
  },

  toggleSimulation: () => {
    const { isSimulationActive } = get()
    if (isSimulationActive) {
      if (simulationTimer) clearInterval(simulationTimer)
      simulationTimer = null
      set({ isSimulationActive: false })
    } else {
      set({ isSimulationActive: true })
      simulationTimer = setInterval(() => {
        // Track biggest mover this tick for toasting
        let biggestMove = 0
        let toastPayload: Parameters<AppStore['addToast']>[0] | null = null

        set((state) => {
          const newAssets = state.assets.map((asset) => {
            // 30% chance to update this asset per tick
            if (Math.random() > 0.3) return asset

            // Random walk: max 0.5% move
            const moveFactor = 1 + (Math.random() * 0.01 - 0.005)
            const newPrice = asset.currentPrice * moveFactor
            const changeRatio = Math.abs(moveFactor - 1)

            // Track notable mover for toast (threshold: >0.25%)
            if (changeRatio > 0.0025 && changeRatio > biggestMove) {
              biggestMove = changeRatio
              toastPayload = {
                type: moveFactor > 1 ? 'positive' : 'negative',
                title: `${asset.symbol} Price Update`,
                message: `${moveFactor > 1 ? '▲' : '▼'} ${formatCurrency(newPrice)} (${((moveFactor - 1) * 100).toFixed(2)}%)`,
              }
            }

            const yesterdayPrice =
              asset.history.length > 1
                ? asset.history[asset.history.length - 2].price
                : asset.history[0].price

            const absolute = newPrice - yesterdayPrice
            const percent = (absolute / yesterdayPrice) * 100

            return {
              ...asset,
              currentPrice: newPrice,
              dailyChangeAbsolute: absolute,
              dailyChangePercent: percent,
            }
          })
          return { assets: newAssets }
        })

        // Emit toast after state update, throttled
        const now = Date.now()
        if (toastPayload && now - lastToastTime > TOAST_THROTTLE_MS) {
          lastToastTime = now
          get().addToast(toastPayload)
        }
      }, 2500) // Tick every 2.5s
    }
  },
})
