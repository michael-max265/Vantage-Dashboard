// ─────────────────────────────────────────────────────────────────────────────
// EmptyState.tsx — Empty data placeholder
// ─────────────────────────────────────────────────────────────────────────────

import { memo } from 'react'
import { motion } from 'framer-motion'

interface EmptyStateProps {
  title?: string
  description?: string
}

export const EmptyState = memo(function EmptyState({
  title = 'No Assets Found',
  description = 'Your portfolio is empty. Add assets to begin tracking your financial intelligence.',
}: EmptyStateProps) {
  return (
    <motion.div
      className="flex flex-col items-center justify-center py-20 gap-4 text-center"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      role="status"
      aria-label={title}
    >
      <div className="w-16 h-16 rounded-full flex items-center justify-center bg-white/5 mb-2">
        <svg
          width="32"
          height="32"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M16 4L4 10V22L16 28L28 22V10L16 4Z"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M16 4V16M4 10L16 16M28 10L16 16"
            stroke="rgba(0,255,135,0.4)"
            strokeWidth="1.5"
          />
        </svg>
      </div>
      <h3 className="text-white/60 font-sans text-base font-medium">{title}</h3>
      <p className="text-white/30 font-sans text-sm max-w-xs leading-relaxed">{description}</p>
    </motion.div>
  )
})
