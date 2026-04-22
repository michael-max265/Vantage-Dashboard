// ─────────────────────────────────────────────────────────────────────────────
// uiSlice.ts — Global UI state: hover sync, projections, sidebar, toasts
// ─────────────────────────────────────────────────────────────────────────────

import type { StateCreator } from 'zustand'

export interface ProjectionParams {
  monthlyContribution: number
  expectedYield: number  // decimal e.g. 0.08 = 8%
  years: number
}

export type ToastType = 'positive' | 'negative' | 'neutral'

export interface Toast {
  id: string
  type: ToastType
  title: string
  message: string
}

export interface UISlice {
  hoveredTimestamp: number | null
  hoveredPrice: number | null
  projections: ProjectionParams
  sidebarOpen: boolean
  expandedAssetId: string | null
  isPrivacyMode: boolean
  toasts: Toast[]

  setHoveredTimestamp: (timestamp: number | null, price: number | null) => void
  updateProjections: (patch: Partial<ProjectionParams>) => void
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  setExpandedAssetId: (id: string | null) => void
  togglePrivacyMode: () => void
  addToast: (toast: Omit<Toast, 'id'>) => void
  removeToast: (id: string) => void
}

export const createUISlice: StateCreator<UISlice, [], [], UISlice> = (set) => ({
  hoveredTimestamp: null,
  hoveredPrice: null,
  projections: {
    monthlyContribution: 1000,
    expectedYield: 0.08,
    years: 10,
  },
  sidebarOpen: true,
  expandedAssetId: null,
  isPrivacyMode: false,
  toasts: [],

  setHoveredTimestamp: (timestamp, price) =>
    set({ hoveredTimestamp: timestamp, hoveredPrice: price }),

  updateProjections: (patch) =>
    set((state) => ({
      projections: { ...state.projections, ...patch },
    })),

  toggleSidebar: () =>
    set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  setExpandedAssetId: (id) => set({ expandedAssetId: id }),

  togglePrivacyMode: () =>
    set((state) => ({ isPrivacyMode: !state.isPrivacyMode })),

  addToast: (toast) =>
    set((state) => ({
      // Cap at 5 to prevent runaway accumulation
      toasts: [
        ...state.toasts.slice(-4),
        { ...toast, id: crypto.randomUUID() },
      ],
    })),

  removeToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
})
