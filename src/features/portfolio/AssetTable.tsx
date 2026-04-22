// ─────────────────────────────────────────────────────────────────────────────
// AssetTable.tsx — Holdings table with Framer Motion layoutId + sparklines
// ─────────────────────────────────────────────────────────────────────────────

import { memo, useMemo, useCallback } from 'react'
import { motion, LayoutGroup } from 'framer-motion'
import { LineChart, Line, ResponsiveContainer } from 'recharts'
import { useStore } from '@/store'
import { useShallow } from 'zustand/react/shallow'
import type { Asset } from '@/store/portfolioSlice'
import { formatCurrency, formatPercent } from '@/utils/format.utility'
import { EmptyState } from '@/components/ui/EmptyState'
import { SkeletonTableRow } from '@/components/ui/SkeletonLoader'

// ── Sparkline (7-day mini chart) ──────────────────────────────────────────────
interface SparklineProps {
  data: Asset['history']
  color: string
  isPositive: boolean
}

const Sparkline = memo(function Sparkline({ data, color, isPositive }: SparklineProps) {
  const last7 = useMemo(() => data.slice(-7), [data])

  return (
    <div className="w-24 h-10" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={last7}>
          <Line
            type="monotone"
            dataKey="price"
            stroke={isPositive ? color : 'var(--color-negative)'}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
})

// Removed inline DetailPanel in favor of right-hand AssetDrawer.
// ── Single asset row ──────────────────────────────────────────────────────────
interface AssetRowProps {
  asset: Asset
  isExpanded: boolean
  onToggle: (id: string) => void
  rank: number
  isPrivacyMode?: boolean
}

const AssetRow = memo(function AssetRow({ asset, isExpanded, onToggle, rank, isPrivacyMode }: AssetRowProps) {
  const isPositive = asset.dailyChangePercent >= 0
  const value = asset.quantity * asset.currentPrice

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        onToggle(asset.id)
      }
    },
    [asset.id, onToggle],
  )

  return (
    <motion.div
      layoutId={`asset-row-${asset.id}`}
      className={`border-b border-[var(--color-border)] last:border-0 transition-colors duration-200 ${
        isExpanded ? 'bg-white/3' : 'hover:bg-white/2'
      }`}
    >
      {/* Main row */}
      <div
        className="flex items-center gap-4 px-8 py-5 cursor-pointer"
        role="button"
        tabIndex={0}
        aria-expanded={isExpanded}
        aria-controls={`asset-detail-${asset.id}`}
        aria-label={`${asset.name} — ${formatCurrency(asset.currentPrice)}. Click to ${isExpanded ? 'collapse' : 'expand'} details.`}
        onClick={() => onToggle(asset.id)}
        onKeyDown={handleKeyDown}
      >
        {/* Rank */}
        <span className="font-mono text-xs text-[var(--color-text-muted)] w-5 text-right shrink-0">
          {rank}
        </span>

        {/* Icon */}
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-xs font-mono font-bold"
          style={{
            background: `${asset.color}18`,
            border: `1px solid ${asset.color}40`,
            color: asset.color,
          }}
          aria-hidden="true"
        >
          {asset.symbol.slice(0, 2)}
        </div>

        {/* Name + symbol */}
        <div className="flex-1 min-w-0">
          <p className="font-sans text-sm font-medium text-white truncate">{asset.name}</p>
          <p className="font-mono text-xs text-[var(--color-text-muted)]">{asset.symbol}</p>
        </div>

        {/* Sparkline */}
        <div className="hidden md:block">
          <Sparkline data={asset.history} color={asset.color} isPositive={isPositive} />
        </div>

        {/* Price */}
        <div className={`text-right min-w-[90px] transition-all duration-300 ${isPrivacyMode ? 'blur-md opacity-40 select-none' : ''}`}>
          <motion.p
            key={asset.currentPrice}
            initial={{ color: isPositive ? '#00e5ff' : '#FF4D6D', scale: 1.05 }}
            animate={{ color: '#ffffff', scale: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="font-mono text-sm font-semibold tabular-nums"
          >
            {formatCurrency(asset.currentPrice)}
          </motion.p>
          <p className={`font-mono text-xs font-medium ${isPositive ? 'text-positive' : 'text-negative'}`}>
            {isPositive ? '+' : ''}{formatPercent(Math.abs(asset.dailyChangePercent))}
          </p>
        </div>

        {/* Portfolio value */}
        <div className={`text-right min-w-[90px] hidden sm:block transition-all duration-300 ${isPrivacyMode ? 'blur-md opacity-40 select-none' : ''}`}>
          <motion.p
            key={value}
            initial={{ color: isPositive ? '#00e5ff' : '#FF4D6D', scale: 1.05 }}
            animate={{ color: '#ffffff', scale: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="font-mono text-sm font-medium tabular-nums"
          >
            {formatCurrency(value)}
          </motion.p>
          <p className="font-sans text-xs text-[var(--color-text-muted)]">Value</p>
        </div>

        {/* Expand chevron */}
        <motion.span
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="shrink-0 text-[var(--color-text-muted)]"
          aria-hidden="true"
        >
          ▾
        </motion.span>
      </div>

      {/* Info: DetailPanel removed here in favor of AssetDrawer */}
    </motion.div>
  )
})

// ── Table header ──────────────────────────────────────────────────────────────
function TableHeader() {
  return (
    <div className="flex items-center gap-4 px-8 py-4 border-b border-[var(--color-border)]">
      <span className="w-5" />
      <span className="w-9" />
      <span className="flex-1 font-sans text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">
        Asset
      </span>
      <span className="hidden md:block w-24 font-sans text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">
        7D Trend
      </span>
      <span className="w-[90px] text-right font-sans text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">
        Price
      </span>
      <span className="hidden sm:block w-[90px] text-right font-sans text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">
        Value
      </span>
      <span className="w-4" />
    </div>
  )
}

// ── AssetTable ────────────────────────────────────────────────────────────────
export const AssetTable = memo(function AssetTable() {
  const { assets, isLoading, expandedAssetId, setExpandedAssetId, isPrivacyMode, isSimulationActive, toggleSimulation } = useStore(useShallow((s) => ({
    assets: s.assets,
    isLoading: s.isLoading,
    expandedAssetId: s.expandedAssetId,
    setExpandedAssetId: s.setExpandedAssetId,
    isPrivacyMode: s.isPrivacyMode,
    isSimulationActive: s.isSimulationActive,
    toggleSimulation: s.toggleSimulation,
  })))

  const handleToggle = useCallback(
    (id: string) => {
      setExpandedAssetId(expandedAssetId === id ? null : id)
    },
    [expandedAssetId, setExpandedAssetId],
  )

  const sortedAssets = useMemo(
    () =>
      [...assets].sort(
        (a, b) => b.quantity * b.currentPrice - a.quantity * a.currentPrice,
      ),
    [assets],
  )

  return (
    <motion.div
      className="surface-card overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-8 pt-6 pb-4">
        <div>
          <h2 className="font-sans text-sm font-semibold text-white">Holdings</h2>
          <p className="font-sans text-xs text-[var(--color-text-muted)] mt-0.5">
            {assets.length} assets · Click a row to expand
          </p>
        </div>
        <button
          onClick={toggleSimulation}
          className={`px-3 py-1.5 rounded-full text-[10px] font-mono font-medium tracking-widest transition-colors cursor-pointer ${
            isSimulationActive 
              ? 'bg-[var(--color-accent-dim)] text-[var(--color-accent)] shadow-[0_0_12px_rgba(0,255,135,0.2)]'
              : 'bg-white/10 text-white/40 hover:bg-white/20'
          }`}
        >
          {isSimulationActive ? 'LIVE' : 'PAUSED'}
        </button>
      </div>

      <TableHeader />

      {isLoading ? (
        <div aria-busy="true" aria-label="Loading assets">
          {Array.from({ length: 5 }, (_, i) => <SkeletonTableRow key={i} />)}
        </div>
      ) : sortedAssets.length === 0 ? (
        <EmptyState />
      ) : (
        <LayoutGroup>
          <div role="list" aria-label="Asset holdings list">
            {sortedAssets.map((asset, idx) => (
              <AssetRow
                key={asset.id}
                asset={asset}
                isExpanded={expandedAssetId === asset.id}
                onToggle={handleToggle}
                rank={idx + 1}
                isPrivacyMode={isPrivacyMode}
              />
            ))}
          </div>
        </LayoutGroup>
      )}
    </motion.div>
  )
})
