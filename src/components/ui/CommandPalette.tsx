// ─────────────────────────────────────────────────────────────────────────────
// CommandPalette.tsx — Cmd+K global palette with full keyboard navigation
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useEffect, useLayoutEffect, useRef, useMemo, memo } from 'react'
import { motion } from 'framer-motion'
import { Portal } from './Portal'
import { useStore } from '@/store'
import { useShallow } from 'zustand/react/shallow'

// ── Unified navigable item type ───────────────────────────────────────────────
type CommandItem = {
  key: string
  type: 'command'
  label: string
  hint: string
  emoji: string
  action: () => void
}

type AssetItem = {
  key: string
  type: 'asset'
  id: string
  name: string
  symbol: string
  color: string
  action: () => void
}

type NavItem = CommandItem | AssetItem

// ── CommandPalette ────────────────────────────────────────────────────────────
export const CommandPalette = memo(function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  const inputRef = useRef<HTMLInputElement>(null)
  const resultsRef = useRef<HTMLDivElement>(null)

  // Keep refs up-to-date to avoid stale closure in keyboard handler
  const flatItemsRef = useRef<NavItem[]>([])
  const activeIndexRef = useRef(0)

  const {
    assets,
    isPrivacyMode,
    togglePrivacyMode,
    setExpandedAssetId,
    setSidebarOpen,
  } = useStore(
    useShallow((s) => ({
      assets: s.assets,
      isPrivacyMode: s.isPrivacyMode,
      togglePrivacyMode: s.togglePrivacyMode,
      setExpandedAssetId: s.setExpandedAssetId,
      setSidebarOpen: s.setSidebarOpen,
    })),
  )

  // Build flat navigable list — only recomputed when deps change
  const flatItems = useMemo<NavItem[]>(() => {
    const q = search.toLowerCase()

    // Commands
    const commands: CommandItem[] = []
    const privacyLabel = isPrivacyMode ? 'Disable Privacy Mode' : 'Enable Privacy Mode'
    const privacyMatch =
      q === '' || privacyLabel.toLowerCase().includes(q) || 'privacy'.includes(q)
    if (privacyMatch) {
      commands.push({
        key: 'cmd-privacy',
        type: 'command',
        label: privacyLabel,
        hint: 'Toggle balance visibility',
        emoji: isPrivacyMode ? '👁️' : '🙈',
        action: () => {
          togglePrivacyMode()
          setOpen(false)
        },
      })
    }

    // Assets
    const assetItems: AssetItem[] = assets
      .filter(
        (a) =>
          q === '' ||
          a.name.toLowerCase().includes(q) ||
          a.symbol.toLowerCase().includes(q),
      )
      .map((a) => ({
        key: `asset-${a.id}`,
        type: 'asset' as const,
        id: a.id,
        name: a.name,
        symbol: a.symbol,
        color: a.color,
        action: () => {
          setExpandedAssetId(a.id)
          setSidebarOpen(false)
          setOpen(false)
          window.scrollTo({ top: 0, behavior: 'smooth' })
        },
      }))

    return [...commands, ...assetItems]
  }, [search, assets, isPrivacyMode, togglePrivacyMode, setExpandedAssetId, setSidebarOpen])

  // Keep refs in sync after each render (avoids stale closures in the effect below)
  useEffect(() => {
    flatItemsRef.current = flatItems
    activeIndexRef.current = activeIndex
  })

  // Keyboard handler — registered once, reads from refs
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
        return
      }
      if (!open) return

      switch (e.key) {
        case 'Escape':
          setOpen(false)
          break
        case 'ArrowDown':
          e.preventDefault()
          setActiveIndex((i) =>
            Math.min(i + 1, flatItemsRef.current.length - 1),
          )
          break
        case 'ArrowUp':
          e.preventDefault()
          setActiveIndex((i) => Math.max(i - 1, 0))
          break
        case 'Enter':
          e.preventDefault()
          flatItemsRef.current[activeIndexRef.current]?.action()
          break
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open]) // Only re-bind on open toggle — refs handle the rest

  // Refocus when opening
  useLayoutEffect(() => {
    if (open) {
      inputRef.current?.focus()
    }
  }, [open])

  // Scroll active item into view
  useEffect(() => {
    if (!resultsRef.current) return
    const el = resultsRef.current.querySelector(
      `[data-palette-index="${activeIndex}"]`,
    )
    el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [activeIndex])

  if (!open) return null

  // Figure out where the command section ends for the section divider
  const commandCount = flatItems.filter((i) => i.type === 'command').length
  const assetCount = flatItems.filter((i) => i.type === 'asset').length

  return (
    <Portal>
      <div className="fixed inset-0 z-[9999] flex items-start justify-center pt-[15vh]">
        {/* Backdrop */}
        <motion.div
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
        />

        {/* Modal */}
        <motion.div
          className="relative w-[90%] max-w-lg glass border border-[var(--color-border)] rounded-2xl shadow-2xl overflow-hidden"
          initial={{ opacity: 0, scale: 0.95, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          {/* Search input */}
          <div className="flex items-center px-4 py-3 border-b border-white/10">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-white/40 shrink-0"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              ref={inputRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search assets or commands…"
              className="flex-1 bg-transparent border-none outline-none text-white px-3 font-sans text-sm placeholder:text-white/30"
              aria-autocomplete="list"
              aria-controls="palette-results"
              autoComplete="off"
              spellCheck={false}
            />
            <div className="flex items-center gap-1.5 shrink-0">
              <kbd className="px-2 py-1 rounded bg-white/10 font-mono text-[10px] text-white/40">
                ↑↓
              </kbd>
              <kbd className="px-2 py-1 rounded bg-white/10 font-mono text-[10px] text-white/40">
                ↵
              </kbd>
              <kbd className="px-2 py-1 rounded bg-white/10 font-mono text-[10px] text-white/40">
                ESC
              </kbd>
            </div>
          </div>

          {/* Results */}
          <div
            id="palette-results"
            ref={resultsRef}
            className="max-h-[340px] overflow-y-auto p-2 [&::-webkit-scrollbar]:hidden"
            role="listbox"
            aria-label="Palette results"
          >
            {flatItems.length === 0 ? (
              <p className="px-3 py-6 text-xs text-white/40 font-sans text-center">
                No results for "{search}"
              </p>
            ) : (
              <>
                {/* Commands section */}
                {commandCount > 0 && (
                  <div className="mb-2">
                    <p className="px-3 py-2 text-[10px] font-sans font-semibold uppercase tracking-widest text-[var(--color-accent-2)]">
                      Commands
                    </p>
                    {flatItems
                      .filter((item): item is CommandItem => item.type === 'command')
                      .map((item, i) => (
                        <PaletteRow
                          key={item.key}
                          index={i}
                          isActive={activeIndex === i}
                          onHover={() => setActiveIndex(i)}
                          onClick={item.action}
                        >
                          <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-base shrink-0">
                            {item.emoji}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-sans text-sm text-white">{item.label}</p>
                            <p className="font-sans text-xs text-[var(--color-text-muted)]">
                              {item.hint}
                            </p>
                          </div>
                        </PaletteRow>
                      ))}
                  </div>
                )}

                {/* Assets section */}
                {assetCount > 0 && (
                  <div>
                    <p className="px-3 py-2 text-[10px] font-sans font-semibold uppercase tracking-widest text-[var(--color-accent)]">
                      Assets
                    </p>
                    {flatItems
                      .filter((item): item is AssetItem => item.type === 'asset')
                      .map((item, i) => {
                        const globalIdx = commandCount + i
                        return (
                          <PaletteRow
                            key={item.key}
                            index={globalIdx}
                            isActive={activeIndex === globalIdx}
                            onHover={() => setActiveIndex(globalIdx)}
                            onClick={item.action}
                          >
                            <div
                              className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-mono font-bold shrink-0"
                              style={{
                                background: `${item.color}18`,
                                border: `1px solid ${item.color}40`,
                                color: item.color,
                              }}
                            >
                              {item.symbol.slice(0, 2)}
                            </div>
                            <span className="font-sans text-sm text-white flex-1">
                              {item.name}
                            </span>
                            <span className="font-mono text-xs text-white/40">
                              {item.symbol}
                            </span>
                          </PaletteRow>
                        )
                      })}
                  </div>
                )}
              </>
            )}
          </div>
        </motion.div>
      </div>
    </Portal>
  )
})

// ── Shared row wrapper ────────────────────────────────────────────────────────
interface PaletteRowProps {
  index: number
  isActive: boolean
  onHover: () => void
  onClick: () => void
  children: React.ReactNode
}

function PaletteRow({ index, isActive, onHover, onClick, children }: PaletteRowProps) {
  return (
    <button
      data-palette-index={index}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors duration-100 cursor-pointer text-left ${
        isActive ? 'bg-white/10' : 'hover:bg-white/6'
      }`}
      onMouseEnter={onHover}
      onClick={onClick}
      role="option"
      aria-selected={isActive}
    >
      {children}
      {isActive && (
        <kbd className="ml-auto shrink-0 px-1.5 py-0.5 rounded bg-white/10 font-mono text-[9px] text-white/40">
          ↵
        </kbd>
      )}
    </button>
  )
}
