// ─────────────────────────────────────────────────────────────────────────────
// DashboardLayout.tsx — 12-column responsive grid with mobile bottom-sheet
// ─────────────────────────────────────────────────────────────────────────────

import { memo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@/store'
import { useShallow } from 'zustand/react/shallow'
import type { ReactNode } from 'react'
import { CommandPalette } from '@/components/ui/CommandPalette'
import { AssetDrawer } from '@/features/portfolio/AssetDrawer'
import { ToastRenderer } from '@/components/ui/Toast'
import { useMousePosition } from '@/hooks/useMousePosition'

interface DashboardLayoutProps {
  topbar: ReactNode
  sidebar: ReactNode
  main: ReactNode
}

export const DashboardLayout = memo(function DashboardLayout({
  topbar,
  sidebar,
  main,
}: DashboardLayoutProps) {
  const { sidebarOpen, setSidebarOpen } = useStore(useShallow((s) => ({
    sidebarOpen: s.sidebarOpen,
    setSidebarOpen: s.setSidebarOpen,
  })))

  const { x, y } = useMousePosition()

  // Close bottom-sheet on escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [setSidebarOpen])

  return (
    <div className="dashboard-grid relative">
      {/* Globals: Cmd+K, Asset Drawer, Toasts, and Spotlight */}
      <CommandPalette />
      <AssetDrawer />
      <ToastRenderer />
      
      <div 
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-500 will-change-[background]"
        style={{
          background: `radial-gradient(800px circle at ${x}px ${y}px, rgba(96, 165, 250, 0.05), transparent 60%)`
        }}
        aria-hidden="true"
      />

      {/* ── Topbar ── */}
      <header className="dashboard-topbar glass sticky top-0 z-40 flex items-center px-8 md:px-10 gap-6">
        {topbar}
      </header>

      {/* ── Sidebar / Bottom-Sheet ── */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            {/* Mobile overlay backdrop */}
            <motion.div
              key="backdrop"
              className="fixed inset-0 z-40 bg-black/50 md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
            />

            <motion.aside
              key="sidebar"
              className="dashboard-sidebar"
              initial={false}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '100%', opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              role="complementary"
              aria-label="Projections panel"
            >
              {/* Mobile drag handle */}
              <div className="flex justify-center pt-3 pb-1 md:hidden">
                <div className="w-10 h-1 rounded-full bg-white/20" aria-hidden="true" />
              </div>
              {sidebar}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ── Main Content ── */}
      <main
        className="dashboard-main"
        id="main-content"
        tabIndex={-1}
        aria-label="Portfolio dashboard"
      >
        {main}
      </main>
    </div>
  )
})
