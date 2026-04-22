// ─────────────────────────────────────────────────────────────────────────────
// AllocationDonut.tsx — Portfolio weight ring chart with animated legend
// ─────────────────────────────────────────────────────────────────────────────

import { memo, useMemo, useState, useCallback } from 'react'
import { PieChart, Pie, Cell, Sector, ResponsiveContainer } from 'recharts'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@/store'
import { useShallow } from 'zustand/react/shallow'
import { formatCurrencyCompact } from '@/utils/format.utility'
import { Skeleton } from '@/components/ui/SkeletonLoader'

// ── Types ─────────────────────────────────────────────────────────────────────
interface DonutSlice {
  id: string
  name: string
  symbol: string
  color: string
  value: number
  percent: number
}

interface ActiveShapeProps {
  cx: number
  cy: number
  innerRadius: number
  outerRadius: number
  startAngle: number
  endAngle: number
  fill: string
}

// ── Active sector shape with outer glow ring ──────────────────────────────────
function renderActiveShape(props: ActiveShapeProps) {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props
  return (
    <g>
      {/* Expanded main sector */}
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius - 4}
        outerRadius={outerRadius + 8}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      {/* Outer accent ring */}
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={outerRadius + 13}
        outerRadius={outerRadius + 17}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        opacity={0.35}
      />
    </g>
  )
}

// ── Legend row ────────────────────────────────────────────────────────────────
interface LegendRowProps {
  slice: DonutSlice
  isActive: boolean
  isPrivacyMode: boolean
  onEnter: () => void
  onLeave: () => void
  delay: number
}

const LegendRow = memo(function LegendRow({
  slice,
  isActive,
  isPrivacyMode,
  onEnter,
  onLeave,
  delay,
}: LegendRowProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.16, 1, 0.3, 1] }}
      className={`flex items-center gap-3 py-2.5 px-3 rounded-xl cursor-pointer transition-all duration-200 ${
        isActive ? 'bg-white/6' : 'hover:bg-white/4'
      }`}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      {/* Color swatch */}
      <div
        className="w-2.5 h-2.5 rounded-full shrink-0 transition-all duration-300"
        style={{
          backgroundColor: slice.color,
          boxShadow: isActive ? `0 0 10px ${slice.color}80` : 'none',
        }}
        aria-hidden="true"
      />

      {/* Name + bar */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <p className="font-sans text-xs font-medium text-white truncate">
            {slice.name}
          </p>
          <span className="font-mono text-[10px] text-[var(--color-text-secondary)] shrink-0">
            {slice.percent.toFixed(1)}%
          </span>
        </div>
        {/* Animated progress bar */}
        <div className="h-[3px] rounded-full bg-white/8 overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: slice.color }}
            initial={{ width: 0 }}
            animate={{ width: `${slice.percent}%` }}
            transition={{ duration: 0.9, delay: delay + 0.15, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      </div>

      {/* Value */}
      <p
        className={`font-mono text-xs font-medium text-white tabular-nums shrink-0 min-w-[52px] text-right transition-all duration-300 ${
          isPrivacyMode ? 'blur-sm opacity-40 select-none' : ''
        }`}
      >
        {formatCurrencyCompact(slice.value)}
      </p>
    </motion.div>
  )
})

// ── AllocationDonut ───────────────────────────────────────────────────────────
export const AllocationDonut = memo(function AllocationDonut() {
  const [activeIdx, setActiveIdx] = useState<number | null>(null)

  const { assets, isLoading, isPrivacyMode } = useStore(
    useShallow((s) => ({
      assets: s.assets,
      isLoading: s.isLoading,
      isPrivacyMode: s.isPrivacyMode,
    })),
  )

  const { slices, totalValue } = useMemo(() => {
    const total = assets.reduce((sum, a) => sum + a.quantity * a.currentPrice, 0)
    const sorted = [...assets]
      .map((a) => {
        const value = a.quantity * a.currentPrice
        return {
          id: a.id,
          name: a.name,
          symbol: a.symbol,
          color: a.color,
          value,
          percent: total > 0 ? (value / total) * 100 : 0,
        } satisfies DonutSlice
      })
      .sort((a, b) => b.value - a.value)
    return { slices: sorted, totalValue: total }
  }, [assets])

  const handleEnter = useCallback((i: number) => setActiveIdx(i), [])
  const handleLeave = useCallback(() => setActiveIdx(null), [])

  // ── Loading skeleton ────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="surface-card p-8 flex flex-col gap-6">
        <Skeleton height={14} width={120} />
        <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-8 items-center">
          <div
            className="skeleton rounded-full mx-auto"
            style={{ width: 200, height: 200 }}
          />
          <div className="flex flex-col gap-3">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} height={48} width="100%" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  const activeSlice = activeIdx !== null ? slices[activeIdx] : null

  return (
    <motion.div
      className="surface-card p-8 flex flex-col gap-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.15 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="font-sans text-xs uppercase tracking-widest text-[var(--color-text-muted)]">
            Allocation
          </p>
          <p className="font-sans text-sm text-[var(--color-text-secondary)] mt-0.5">
            Distribution by portfolio weight
          </p>
        </div>
        <p
          className={`font-mono text-sm font-semibold text-white tabular-nums transition-all duration-300 ${
            isPrivacyMode ? 'blur-sm opacity-40 select-none' : ''
          }`}
        >
          {formatCurrencyCompact(totalValue)}
        </p>
      </div>

      {/* Chart + Legend */}
      <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-8 items-center">
        {/* ── Donut ring ── */}
        <div className="relative mx-auto" style={{ width: 200, height: 200 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={slices}
                cx="50%"
                cy="50%"
                innerRadius={62}
                outerRadius={86}
                dataKey="value"
                stroke="#0f0f0f"
                strokeWidth={3}
                // @ts-expect-error Recharts v3 types missing activeIndex
                activeIndex={activeIdx ?? undefined}
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                activeShape={renderActiveShape as any}
                onMouseEnter={(_, index) => handleEnter(index)}
                onMouseLeave={handleLeave}
                isAnimationActive
                animationBegin={0}
                animationDuration={900}
                animationEasing="ease-out"
              >
                {slices.map((s) => (
                  <Cell key={s.id} fill={s.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>

          {/* Center label overlay */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <AnimatePresence mode="wait">
              {activeSlice ? (
                <motion.div
                  key={activeSlice.id}
                  className="flex flex-col items-center gap-0.5"
                  initial={{ opacity: 0, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.88 }}
                  transition={{ duration: 0.15 }}
                >
                  <p
                    className="font-mono text-[10px] font-bold uppercase tracking-widest"
                    style={{ color: activeSlice.color }}
                  >
                    {activeSlice.symbol}
                  </p>
                  <p
                    className={`font-mono text-xl font-bold text-white tabular-nums transition-all duration-300 ${
                      isPrivacyMode ? 'blur-sm opacity-40 select-none' : ''
                    }`}
                  >
                    {formatCurrencyCompact(activeSlice.value)}
                  </p>
                  <p className="font-sans text-xs text-[var(--color-text-secondary)]">
                    {activeSlice.percent.toFixed(1)}%
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="total"
                  className="flex flex-col items-center gap-0.5"
                  initial={{ opacity: 0, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.88 }}
                  transition={{ duration: 0.15 }}
                >
                  <p className="font-sans text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">
                    Total
                  </p>
                  <p
                    className={`font-mono text-xl font-bold text-white tabular-nums transition-all duration-300 ${
                      isPrivacyMode ? 'blur-xl opacity-30 select-none' : ''
                    }`}
                  >
                    {formatCurrencyCompact(totalValue)}
                  </p>
                  <p className="font-sans text-xs text-[var(--color-text-secondary)]">
                    {slices.length} assets
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* ── Legend ── */}
        <div className="flex flex-col gap-0.5" role="list" aria-label="Asset allocation">
          {slices.map((slice, i) => (
            <LegendRow
              key={slice.id}
              slice={slice}
              isActive={activeIdx === i}
              isPrivacyMode={isPrivacyMode}
              onEnter={() => handleEnter(i)}
              onLeave={handleLeave}
              delay={i * 0.07}
            />
          ))}
        </div>
      </div>
    </motion.div>
  )
})
