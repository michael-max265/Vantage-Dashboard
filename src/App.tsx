// ─────────────────────────────────────────────────────────────────────────────
// App.tsx — Root component. Wires all features into DashboardLayout.
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect, memo } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useStore } from '@/store'
import { useShallow } from 'zustand/react/shallow'
// Layout
import { DashboardLayout } from '@/components/layout/DashboardLayout'

// Features
import { HeroBalance } from '@/features/portfolio/HeroBalance'
import { PortfolioChart } from '@/features/portfolio/PortfolioChart'
import { AssetTable } from '@/features/portfolio/AssetTable'
import { AllocationDonut } from '@/features/portfolio/AllocationDonut'
import { DailyChangeCards } from '@/features/market/DailyChangeCard'
import { ProjectionsSidebar } from '@/features/projections/ProjectionsSidebar'

// ── Topbar ────────────────────────────────────────────────────────────────────
const Topbar = memo(function Topbar() {
  const { sidebarOpen, toggleSidebar } = useStore(useShallow((s) => ({
    sidebarOpen: s.sidebarOpen,
    toggleSidebar: s.toggleSidebar,
  })))

  return (
    <>
      {/* Logo */}
      <div className="flex items-center gap-2.5 mr-auto">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: 'var(--color-accent-dim)' }}
          aria-hidden="true"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M2 12L6 7L9 10L13 4" stroke="#00e5ff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="13" cy="4" r="1.5" fill="#00e5ff" />
          </svg>
        </div>
        <span className="font-mono text-sm font-bold tracking-widest text-white uppercase">
          Vantage
        </span>
        <span
          className="font-mono text-[9px] px-1.5 py-0.5 rounded border text-[var(--color-accent)] border-[var(--color-accent)]/30 uppercase tracking-wider"
          style={{ background: 'var(--color-accent-dim)' }}
        >
          Beta
        </span>
      </div>

      {/* Nav items */}
      <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
        {['Portfolio', 'Markets', 'Analytics'].map((item) => (
          <button
            key={item}
            className="px-3 py-1.5 rounded-lg text-xs font-sans font-medium text-[var(--color-text-secondary)] hover:text-white hover:bg-white/6 transition-all duration-150 cursor-pointer"
            aria-current={item === 'Portfolio' ? 'page' : undefined}
          >
            {item}
          </button>
        ))}
      </nav>

      {/* Right actions */}
      <div className="flex items-center gap-2">
        {/* Projections toggle */}
        <button
          id="toggle-projections"
          className="btn-icon"
          onClick={toggleSidebar}
          aria-label={sidebarOpen ? 'Close projections panel' : 'Open projections panel'}
          aria-expanded={sidebarOpen}
          aria-controls="projections-panel"
          title="What-If Engine"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M2 13h2v-4H2v4zm3 0h2V6H5v7zm3 0h2V3H8v10zm3 0h2V9h-2v4z" fillOpacity="0.7" />
          </svg>
        </button>

        {/* Notification bell */}
        <button className="btn-icon" aria-label="Notifications">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" fillOpacity="0.7">
            <path d="M8 1a5 5 0 0 0-5 5v3l-1.5 2H14.5L13 9V6a5 5 0 0 0-5-5zM6 13a2 2 0 0 0 4 0H6z" />
          </svg>
        </button>

        {/* Avatar */}
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-mono font-bold cursor-pointer"
          style={{
            background: 'linear-gradient(135deg, #00e5ff 0%, #2979ff 50%, #651fff 100%)',
            color: '#050505',
          }}
          role="button"
          tabIndex={0}
          aria-label="Account settings"
        >
          JD
        </div>
      </div>
    </>
  )
})

// ── Main content ──────────────────────────────────────────────────────────────
const MainContent = memo(function MainContent() {
  return (
    <>
      <HeroBalance />
      <DailyChangeCards />
      <PortfolioChart />
      <AllocationDonut />
      <AssetTable />
    </>
  )
})

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const initializePortfolio = useStore((s) => s.initializePortfolio)

  useEffect(() => {
    initializePortfolio()
  }, [initializePortfolio])

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        <DashboardLayout
          topbar={<Topbar />}
          sidebar={<ProjectionsSidebar />}
          main={<MainContent />}
        />
      </motion.div>
    </AnimatePresence>
  )
}
