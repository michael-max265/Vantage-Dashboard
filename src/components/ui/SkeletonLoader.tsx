// ─────────────────────────────────────────────────────────────────────────────
// SkeletonLoader.tsx — Shimmer placeholder for loading states
// ─────────────────────────────────────────────────────────────────────────────

import { memo } from 'react'

interface SkeletonProps {
  className?: string
  height?: string | number
  width?: string | number
  rounded?: 'sm' | 'md' | 'lg' | 'full'
}

export const Skeleton = memo(function Skeleton({
  className = '',
  height,
  width,
  rounded = 'md',
}: SkeletonProps) {
  const roundedMap = {
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    full: 'rounded-full',
  }

  return (
    <div
      className={`skeleton ${roundedMap[rounded]} ${className}`}
      style={{ height, width }}
      aria-hidden="true"
    />
  )
})

interface SkeletonCardProps {
  rows?: number
}

export const SkeletonCard = memo(function SkeletonCard({ rows = 3 }: SkeletonCardProps) {
  return (
    <div className="surface-card p-6 space-y-4" aria-busy="true" aria-label="Loading content">
      <Skeleton height={20} width="40%" />
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} height={14} width={`${70 + (i % 3) * 10}%`} />
      ))}
    </div>
  )
})

export const SkeletonChart = memo(function SkeletonChart() {
  return (
    <div className="surface-card p-6" aria-busy="true" aria-label="Loading chart">
      <Skeleton height={20} width="30%" className="mb-4" />
      <Skeleton height={200} rounded="lg" />
    </div>
  )
})

export const SkeletonTableRow = memo(function SkeletonTableRow() {
  return (
    <div className="flex items-center gap-4 py-4 px-6 border-b border-white/5">
      <Skeleton height={36} width={36} rounded="full" />
      <div className="flex-1 space-y-2">
        <Skeleton height={14} width="30%" />
        <Skeleton height={12} width="20%" />
      </div>
      <Skeleton height={14} width={80} />
      <Skeleton height={14} width={60} />
      <Skeleton height={32} width={100} rounded="sm" />
    </div>
  )
})
