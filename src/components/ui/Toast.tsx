// ─────────────────────────────────────────────────────────────────────────────
// Toast.tsx — Ephemeral notification system
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect, memo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Portal } from './Portal'
import { useStore } from '@/store'
import type { Toast } from '@/store/uiSlice'

const DURATION_MS = 3500

const COLOR: Record<Toast['type'], string> = {
  positive: 'var(--color-accent)',
  negative: 'var(--color-negative)',
  neutral:  'var(--color-accent-2)',
}

// ── Single toast item ─────────────────────────────────────────────────────────
const ToastItem = memo(function ToastItem({ toast }: { toast: Toast }) {
  const removeToast = useStore((s) => s.removeToast)

  // Auto-dismiss
  useEffect(() => {
    const id = setTimeout(() => removeToast(toast.id), DURATION_MS + 400)
    return () => clearTimeout(id)
  }, [toast.id, removeToast])

  const color = COLOR[toast.type]

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 56, scale: 0.94 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 56, scale: 0.94, transition: { duration: 0.2 } }}
      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden glass rounded-xl shadow-2xl border border-white/8 flex gap-3 p-4 pr-10"
      style={{ minWidth: 272, maxWidth: 320 }}
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      {/* Left accent stripe */}
      <div
        className="w-0.5 rounded-full self-stretch shrink-0 transition-colors"
        style={{ backgroundColor: color }}
        aria-hidden="true"
      />

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="font-sans text-xs font-semibold text-white truncate">
          {toast.title}
        </p>
        <p className="font-mono text-xs text-[var(--color-text-secondary)] mt-0.5 truncate">
          {toast.message}
        </p>
      </div>

      {/* Dismiss button */}
      <button
        onClick={() => removeToast(toast.id)}
        className="absolute top-2.5 right-2.5 w-5 h-5 flex items-center justify-center rounded-full text-white/30 hover:text-white hover:bg-white/10 transition-colors cursor-pointer text-xs leading-none"
        aria-label="Dismiss notification"
      >
        ×
      </button>

      {/* Depleting progress bar */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-[2px]"
        style={{ backgroundColor: color, opacity: 0.45 }}
        initial={{ scaleX: 1, transformOrigin: 'left center' }}
        animate={{ scaleX: 0, transformOrigin: 'left center' }}
        transition={{ duration: DURATION_MS / 1000, ease: 'linear' }}
        aria-hidden="true"
      />
    </motion.div>
  )
})

// ── Toast renderer — mount once in DashboardLayout ────────────────────────────
export function ToastRenderer() {
  const toasts = useStore((s) => s.toasts)

  return (
    <Portal>
      <div
        className="fixed bottom-6 right-6 z-[9998] flex flex-col gap-2 items-end"
        aria-label="Notifications"
      >
        <AnimatePresence mode="popLayout">
          {toasts.map((toast) => (
            <ToastItem key={toast.id} toast={toast} />
          ))}
        </AnimatePresence>
      </div>
    </Portal>
  )
}
