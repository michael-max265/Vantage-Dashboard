// ─────────────────────────────────────────────────────────────────────────────
// DailyChangeCard.tsx — Per-asset change card synced to chart hover
// ─────────────────────────────────────────────────────────────────────────────

import { memo, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@/store'
import { useShallow } from 'zustand/react/shallow'
import { formatCurrency, formatPercent } from '@/utils/format.utility'
import { Skeleton } from '@/components/ui/SkeletonLoader'

interface MetricCardProps {
  label: string
  value: string
  delta?: string
  isPositive?: boolean
  isHovered?: boolean
}

const MetricCard = memo(function MetricCard({
  label,
  value,
  delta,
  isPositive = true,
  isHovered = false,
}: MetricCardProps) {
  return (
    <motion.div
      className={`surface-card p-4 flex flex-col gap-1 transition-all duration-200 ${
        isHovered ? 'border-[var(--color-border-hover)] shadow-[var(--shadow-glow)]' : ''
      }`}
      layout
    >
      <p className="font-sans text-[10px] uppercase tracking-widest text-[var(--color-text-muted)] truncate">
        {label}
      </p>
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span className="font-mono text-lg font-semibold text-white tabular-nums truncate">
          {value}
        </span>
        {delta && (
          <AnimatePresence mode="wait">
            <motion.span
              key={delta}
              className={`font-mono text-xs font-medium ${
                isPositive ? 'text-[var(--color-accent)]' : 'text-[var(--color-negative)]'
              }`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
            >
              {isPositive ? '+' : ''}{delta}
            </motion.span>
          </AnimatePresence>
        )}
      </div>
    </motion.div>
  )
})

export const DailyChangeCards = memo(function DailyChangeCards() {
  const { assets, isLoading, hoveredTimestamp } = useStore(useShallow((s) => ({
    assets: s.assets,
    isLoading: s.isLoading,
    hoveredTimestamp: s.hoveredTimestamp,
  })))

  const topAssets = useMemo(() => assets.slice(0, 4), [assets])

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="surface-card p-4 space-y-2">
            <Skeleton height={10} width="60%" />
            <Skeleton height={22} width="80%" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div
      className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      role="region"
      aria-label="Asset performance cards"
    >
      {topAssets.map((asset) => (
        <MetricCard
          key={asset.id}
          label={`${asset.symbol} / USD`}
          value={formatCurrency(asset.currentPrice)}
          delta={formatPercent(Math.abs(asset.dailyChangePercent))}
          isPositive={asset.dailyChangePercent >= 0}
          isHovered={hoveredTimestamp !== null}
        />
      ))}
    </div>
  )
})
