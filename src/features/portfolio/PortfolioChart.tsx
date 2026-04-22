// ─────────────────────────────────────────────────────────────────────────────
// PortfolioChart.tsx — Main area chart with shared pointer + projection shadow
// ─────────────────────────────────────────────────────────────────────────────

import { memo, useMemo, useCallback, useState } from 'react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore, selectTotalPortfolioValue } from '@/store'
import { useShallow } from 'zustand/react/shallow'
import { useChartSync } from '@/hooks/useChartSync'
import { generateProjectionPoints } from '@/utils/math.utility'
import { formatCurrency, formatDate } from '@/utils/format.utility'
import { SkeletonChart } from '@/components/ui/SkeletonLoader'
import { Portal } from '@/components/ui/Portal'

// ── Chart period selector ─────────────────────────────────────────────────────
const PERIODS = ['1W', '1M', '3M', '6M', '1Y'] as const
type Period = (typeof PERIODS)[number]

const PERIOD_DAYS: Record<Period, number> = {
  '1W': 7, '1M': 30, '3M': 90, '6M': 180, '1Y': 365,
}

// ── Custom Tooltip (portaled) ─────────────────────────────────────────────────
interface CustomTooltipData {
  x: number
  y: number
  value: number
  timestamp: number
  visible: boolean
}

function FloatingTooltip({ data }: { data: CustomTooltipData }) {
  if (!data.visible) return null
  return (
    <Portal>
      <div
        className="fixed z-[9999] pointer-events-none"
        style={{ left: data.x + 16, top: data.y - 48 }}
      >
        <motion.div
          className="glass rounded-xl px-3 py-2 shadow-lg border border-white/10"
          initial={{ opacity: 0, scale: 0.92, y: 4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92 }}
          transition={{ duration: 0.15 }}
        >
          <p className="font-mono text-sm font-semibold text-white tabular-nums">
            {formatCurrency(data.value)}
          </p>
          <p className="font-sans text-xs text-[var(--color-text-secondary)]">
            {formatDate(data.timestamp)}
          </p>
        </motion.div>
      </div>
    </Portal>
  )
}

// Recharts requires this shape but we use a custom floating tooltip instead
function SilentTooltip() {
  return null
}

// ── Main Chart ────────────────────────────────────────────────────────────────
export const PortfolioChart = memo(function PortfolioChart() {
  const { assets, isLoading, projections } = useStore(useShallow((s) => ({
    assets: s.assets,
    isLoading: s.isLoading,
    projections: s.projections,
  })))

  const { onChartMouseMove, onChartMouseLeave } = useChartSync()
  const [period, setPeriod] = useState<Period>('1Y')
  const [tooltipData, setTooltipData] = useState<CustomTooltipData>({
    x: 0, y: 0, value: 0, timestamp: 0, visible: false,
  })

  // Aggregate portfolio value across all assets for each day
  const chartData = useMemo(() => {
    if (assets.length === 0) return []
    const days = PERIOD_DAYS[period]
    const baseAsset = assets[0]
    const sliceStart = Math.max(0, baseAsset.history.length - days)

    return baseAsset.history.slice(sliceStart).map((point, idx) => {
      const totalValue = assets.reduce((sum, asset) => {
        const histIdx = Math.max(0, (asset.history.length - days) + idx)
        return sum + (asset.history[histIdx]?.price ?? 0) * asset.quantity
      }, 0)
      return { timestamp: point.timestamp, price: totalValue, date: point.date }
    })
  }, [assets, period])

  // Projection overlay data
  const projectionData = useMemo(() => {
    if (assets.length === 0) return []
    const currentValue = selectTotalPortfolioValue(assets)
    return generateProjectionPoints(
      currentValue,
      projections.monthlyContribution,
      projections.expectedYield,
      projections.years,
    )
  }, [assets, projections])

  // Merge main data with projection for the shadow area
  const mergedData = useMemo(() => {
    const baseData = chartData.map((d) => ({ ...d, projected: undefined as number | undefined }))
    if (projectionData.length === 0) return baseData

    // Append projection points after chart data ends
    const projPoints = projectionData.map((d) => ({
      timestamp: d.timestamp,
      price: undefined as number | undefined,
      date: d.date,
      projected: d.price,
    }))
    return [...baseData, ...projPoints]
  }, [chartData, projectionData])

  const handleMouseMove = useCallback(
    (state: Parameters<typeof onChartMouseMove>[0] & { chartX?: number; chartY?: number }) => {
      onChartMouseMove(state)
      if (state.isTooltipActive && state.activePayload && state.activePayload.length > 0) {
        const payload = state.activePayload[0].payload as { timestamp: number; price: number }
        setTooltipData({
          x: state.chartX ?? 0,
          y: state.chartY ?? 0,
          value: payload.price,
          timestamp: payload.timestamp,
          visible: true,
        })
      }
    },
    [onChartMouseMove],
  )

  const handleMouseLeave = useCallback(() => {
    onChartMouseLeave()
    setTooltipData((prev) => ({ ...prev, visible: false }))
  }, [onChartMouseLeave])

  if (isLoading) return <SkeletonChart />

  const firstValue = chartData[0]?.price ?? 0
  const lastValue = chartData[chartData.length - 1]?.price ?? 0
  const isPositive = lastValue >= firstValue

  return (
    <motion.div
      className="surface-card p-8 flex flex-col gap-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="font-sans text-xs uppercase tracking-widest text-[var(--color-text-muted)]">
            Portfolio Performance
          </p>
          <p className="font-sans text-sm text-[var(--color-text-secondary)] mt-0.5">
            Aggregated NAV across all holdings
          </p>
        </div>

        {/* Period selector */}
        <div
          className="flex items-center gap-1 p-1 rounded-xl bg-white/5"
          role="group"
          aria-label="Chart period selector"
        >
          {PERIODS.map((p) => (
            <button
              key={p}
              id={`period-${p}`}
              onClick={() => setPeriod(p)}
              aria-pressed={period === p}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all duration-200 cursor-pointer ${
                period === p
                  ? 'bg-[var(--color-accent)] text-black'
                  : 'text-[var(--color-text-secondary)] hover:text-white hover:bg-white/8'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="h-[220px] md:h-[280px] w-full" role="img" aria-label="Portfolio value chart">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={mergedData}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            margin={{ top: 4, right: 4, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="gradMain" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isPositive ? '#00e5ff' : '#FF4D6D'} stopOpacity={0.25} />
                <stop offset="100%" stopColor={isPositive ? '#00e5ff' : '#FF4D6D'} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradProjection" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2979ff" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#2979ff" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.04)"
              vertical={false}
            />

            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
              interval="preserveStartEnd"
            />

            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
              tickFormatter={(v: number) =>
                v >= 1000000
                  ? `$${(v / 1000000).toFixed(1)}M`
                  : v >= 1000
                  ? `$${(v / 1000).toFixed(0)}K`
                  : `$${v.toFixed(0)}`
              }
              width={64}
            />

            <Tooltip content={<SilentTooltip />} />

            {/* Main portfolio area */}
            <Area
              type="monotone"
              dataKey="price"
              stroke={isPositive ? '#00e5ff' : '#FF4D6D'}
              strokeWidth={2}
              fill="url(#gradMain)"
              dot={false}
              activeDot={{ r: 4, fill: isPositive ? '#00e5ff' : '#FF4D6D', strokeWidth: 0 }}
              connectNulls={false}
            />

            {/* Projection shadow area */}
            <Area
              type="monotone"
              dataKey="projected"
              stroke="#2979ff"
              strokeWidth={1.5}
              strokeDasharray="5 4"
              fill="url(#gradProjection)"
              dot={false}
              activeDot={false}
              connectNulls={false}
            />

            {/* Reference line at chart/projection boundary */}
            {projectionData.length > 0 && (
              <ReferenceLine
                x={chartData[chartData.length - 1]?.date}
                stroke="rgba(255,255,255,0.15)"
                strokeDasharray="4 4"
                label={{
                  value: 'Today',
                  position: 'insideTopRight',
                  fill: 'rgba(255,255,255,0.3)',
                  fontSize: 10,
                  fontFamily: 'var(--font-mono)',
                }}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Floating tooltip portaled to body */}
      <AnimatePresence>
        {tooltipData.visible && <FloatingTooltip data={tooltipData} />}
      </AnimatePresence>
    </motion.div>
  )
})
