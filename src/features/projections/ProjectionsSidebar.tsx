// ─────────────────────────────────────────────────────────────────────────────
// ProjectionsSidebar.tsx — What-If engine with FV annuity sliders
// ─────────────────────────────────────────────────────────────────────────────

import { memo, useMemo, useCallback, useId } from 'react'
import { motion } from 'framer-motion'
import { useStore, selectTotalPortfolioValue } from '@/store'
import { useShallow } from 'zustand/react/shallow'
import { calcFutureValue } from '@/utils/math.utility'
import { formatCurrency, formatCurrencyCompact } from '@/utils/format.utility'
import { Skeleton } from '@/components/ui/SkeletonLoader'

// ── Slider ────────────────────────────────────────────────────────────────────
interface SliderFieldProps {
  id: string
  label: string
  value: number
  min: number
  max: number
  step: number
  format: (v: number) => string
  onChange: (v: number) => void
}

const SliderField = memo(function SliderField({
  id, label, value, min, max, step, format, onChange,
}: SliderFieldProps) {
  const pct = ((value - min) / (max - min)) * 100

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between items-center">
        <label htmlFor={id} className="font-sans text-xs text-[var(--color-text-secondary)] uppercase tracking-wider">
          {label}
        </label>
        <span className="font-mono text-sm font-semibold text-white tabular-nums">
          {format(value)}
        </span>
      </div>
      <div className="relative h-5 flex items-center">
        <div className="absolute inset-x-0 h-1 rounded-full bg-white/8" />
        <div
          className="absolute left-0 h-1 rounded-full bg-[var(--color-accent-2)]"
          style={{ width: `${pct}%` }}
        />
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer h-5"
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
          aria-valuetext={format(value)}
        />
        {/* Thumb */}
        <div
          className="absolute w-4 h-4 rounded-full bg-white shadow-md border-2 border-[var(--color-accent-2)] pointer-events-none"
          style={{ left: `calc(${pct}% - 8px)` }}
        />
      </div>
    </div>
  )
})

// ── FV Result display ─────────────────────────────────────────────────────────
interface FVResultProps {
  currentValue: number
  futureValue: number
  years: number
}

function FVResult({ currentValue, futureValue, years }: FVResultProps) {
  const growth = futureValue - currentValue
  const growthPct = currentValue > 0 ? (growth / currentValue) * 100 : 0

  return (
    <div className="rounded-xl p-6 bg-[var(--color-accent-2-dim)] border border-[var(--color-accent-2)]/20 space-y-4">
      <p className="font-sans text-xs uppercase tracking-widest text-[var(--color-accent-2)]">
        Projected Value in {years}y
      </p>
      <motion.p
        key={futureValue.toFixed(0)}
        className="font-mono text-3xl font-bold text-white tabular-nums"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        aria-live="polite"
        aria-atomic="true"
      >
        {formatCurrencyCompact(futureValue)}
      </motion.p>
      <div className="flex gap-3">
        <div>
          <p className="font-sans text-[10px] text-[var(--color-text-muted)] uppercase tracking-wider">Growth</p>
          <p className="font-mono text-sm text-[var(--color-accent)] font-medium">
            +{formatCurrencyCompact(growth)}
          </p>
        </div>
        <div>
          <p className="font-sans text-[10px] text-[var(--color-text-muted)] uppercase tracking-wider">ROI</p>
          <p className="font-mono text-sm text-[var(--color-accent)] font-medium">
            +{growthPct.toFixed(1)}%
          </p>
        </div>
      </div>
    </div>
  )
}

// ── Main Sidebar ──────────────────────────────────────────────────────────────
export const ProjectionsSidebar = memo(function ProjectionsSidebar() {
  const baseId = useId()
  const { assets, isLoading, projections, updateProjections } = useStore(useShallow((s) => ({
    assets: s.assets,
    isLoading: s.isLoading,
    projections: s.projections,
    updateProjections: s.updateProjections,
  })))

  const currentValue = useMemo(() => selectTotalPortfolioValue(assets), [assets])

  const futureValue = useMemo(
    () => calcFutureValue(
      projections.monthlyContribution,
      projections.expectedYield,
      projections.years,
    ) + currentValue * Math.pow(1 + projections.expectedYield / 12, projections.years * 12),
    [projections, currentValue],
  )

  const handleContribution = useCallback(
    (v: number) => updateProjections({ monthlyContribution: v }),
    [updateProjections],
  )
  const handleYield = useCallback(
    (v: number) => updateProjections({ expectedYield: v }),
    [updateProjections],
  )
  const handleYears = useCallback(
    (v: number) => updateProjections({ years: v }),
    [updateProjections],
  )

  return (
    <div className="p-8 flex flex-col gap-8 h-full">
      {/* Title */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <div className="w-2 h-2 rounded-full bg-[var(--color-accent-2)]" aria-hidden="true" />
          <h2 className="font-sans text-sm font-semibold text-white uppercase tracking-widest">
            What-If Engine
          </h2>
        </div>
        <p className="font-sans text-xs text-[var(--color-text-muted)] leading-relaxed">
          Adjust the sliders to model future portfolio scenarios using annuity mathematics.
        </p>
      </div>

      {/* Current Portfolio */}
      {isLoading ? (
        <div className="space-y-2">
          <Skeleton height={12} width="50%" />
          <Skeleton height={28} width="80%" />
        </div>
      ) : (
        <div className="rounded-xl p-6 bg-white/4 border border-[var(--color-border)]">
          <p className="font-sans text-[10px] uppercase tracking-widest text-[var(--color-text-muted)] mb-1">
            Current Value
          </p>
          <p className="font-mono text-2xl font-bold text-white tabular-nums">
            {formatCurrency(currentValue)}
          </p>
        </div>
      )}

      {/* Sliders */}
      <div className="flex flex-col gap-6" role="group" aria-label="Projection parameters">
        <SliderField
          id={`${baseId}-contribution`}
          label="Monthly Contribution"
          value={projections.monthlyContribution}
          min={0}
          max={10000}
          step={100}
          format={(v) => `$${v.toLocaleString()}`}
          onChange={handleContribution}
        />
        <SliderField
          id={`${baseId}-yield`}
          label="Expected Annual Yield"
          value={projections.expectedYield}
          min={0}
          max={0.3}
          step={0.005}
          format={(v) => `${(v * 100).toFixed(1)}%`}
          onChange={handleYield}
        />
        <SliderField
          id={`${baseId}-years`}
          label="Time Horizon"
          value={projections.years}
          min={1}
          max={30}
          step={1}
          format={(v) => `${v}y`}
          onChange={handleYears}
        />
      </div>

      {/* FV Result */}
      {isLoading ? (
        <div className="space-y-2">
          <Skeleton height={12} width="60%" />
          <Skeleton height={36} width="90%" />
        </div>
      ) : (
        <FVResult
          currentValue={currentValue}
          futureValue={futureValue}
          years={projections.years}
        />
      )}

      {/* Formula reference */}
      <div className="rounded-lg p-5 bg-white/3 border border-[var(--color-border)] mt-auto">
        <p className="font-sans text-[10px] uppercase tracking-widest text-[var(--color-text-muted)] mb-1">
          Formula
        </p>
        <p className="font-mono text-xs text-[var(--color-text-secondary)] leading-relaxed">
          FV = PMT × ((1+r)ⁿ − 1) / r
        </p>
      </div>
    </div>
  )
})
