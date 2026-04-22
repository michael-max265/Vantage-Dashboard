// ─────────────────────────────────────────────────────────────────────────────
// HeroBalance.tsx — Rolling digit animation for total portfolio value
// ─────────────────────────────────────────────────────────────────────────────

import { memo, useMemo } from 'react'
import { motion, useSpring, useTransform } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { useStore, selectTotalPortfolioValue, selectTotalDailyChange } from '@/store'
import { useShallow } from 'zustand/react/shallow'
import { formatCurrency, formatPercent } from '@/utils/format.utility'
import { Skeleton } from '@/components/ui/SkeletonLoader'


// ── Rolling digit for hero ────────────────────────────────────────────────────
interface RollingNumberProps {
  value: number
}

function RollingNumber({ value }: RollingNumberProps) {
  const spring = useSpring(value, { stiffness: 80, damping: 20 })
  const displayValue = useTransform(spring, (v) => formatCurrency(v))
  const displayRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    spring.set(value)
  }, [value, spring])

  useEffect(() => {
    const unsubscribe = displayValue.on('change', (v) => {
      if (displayRef.current) displayRef.current.textContent = v
    })
    return unsubscribe
  }, [displayValue])

  return (
    <span
      ref={displayRef}
      className="font-mono tabular-nums"
      aria-live="polite"
      aria-atomic="true"
    >
      {formatCurrency(value)}
    </span>
  )
}

// ── Delta badge ───────────────────────────────────────────────────────────────
interface DeltaBadgeProps {
  absolute: number
  percent: number
}

function DeltaBadge({ absolute, percent }: DeltaBadgeProps) {
  const isPositive = absolute >= 0
  return (
    <motion.div
      className="flex items-center gap-2"
      key={`${absolute.toFixed(2)}`}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <span
        className={`flex items-center gap-1 text-sm font-mono font-medium px-2.5 py-1 rounded-full ${
          isPositive
            ? 'text-[var(--color-accent)] bg-[var(--color-accent-dim)]'
            : 'text-[var(--color-negative)] bg-[var(--color-negative-dim)]'
        }`}
      >
        <span aria-hidden="true">{isPositive ? '▲' : '▼'}</span>
        {formatPercent(Math.abs(percent))}
      </span>
      <span className="text-[var(--color-text-secondary)] text-sm font-mono">
        {isPositive ? '+' : ''}{formatCurrency(absolute)} today
      </span>
    </motion.div>
  )
}

// ── HeroBalance ───────────────────────────────────────────────────────────────
export const HeroBalance = memo(function HeroBalance() {
  const { assets, isLoading, hoveredPrice, hoveredTimestamp, isPrivacyMode } = useStore(useShallow((s) => ({
    assets: s.assets,
    isLoading: s.isLoading,
    hoveredPrice: s.hoveredPrice,
    hoveredTimestamp: s.hoveredTimestamp,
    isPrivacyMode: s.isPrivacyMode,
  })))

  const totalValue = useMemo(() => selectTotalPortfolioValue(assets), [assets])
  const { absolute, percent } = useMemo(() => selectTotalDailyChange(assets), [assets])

  // When hovering chart, show portfolio value at that timestamp
  const displayValue = hoveredTimestamp !== null && hoveredPrice !== null
    ? hoveredPrice * (assets.length > 0 ? totalValue / (assets[0]?.currentPrice || 1) : 1)
    : totalValue

  if (isLoading) {
    return (
      <div className="space-y-3" aria-busy="true" aria-label="Loading portfolio balance">
        <Skeleton height={14} width={120} />
        <Skeleton height={52} width={280} />
        <Skeleton height={24} width={200} rounded="full" />
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-2"
    >
      <p className="font-sans text-xs font-medium uppercase tracking-widest text-[var(--color-text-secondary)]">
        {hoveredTimestamp ? 'Portfolio at Point' : 'Total Portfolio Value'}
      </p>

      <h1
        className={`text-5xl md:text-6xl font-mono font-bold tracking-tight text-white transition-all duration-300 ${isPrivacyMode ? 'blur-xl opacity-40 select-none' : ''}`}
        aria-label={`Total portfolio value: ${formatCurrency(totalValue)}`}
      >
        <RollingNumber value={displayValue} />
      </h1>

      <div className={`transition-all duration-300 ${isPrivacyMode ? 'blur-md opacity-40 select-none' : ''}`}>
        <DeltaBadge absolute={absolute} percent={percent} />
      </div>
    </motion.div>
  )
})
