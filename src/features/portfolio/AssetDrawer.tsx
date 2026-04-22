// ─────────────────────────────────────────────────────────────────────────────
// AssetDrawer.tsx — Off-canvas deep dive drawer for a selected asset
// ─────────────────────────────────────────────────────────────────────────────

import { memo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@/store'
import { useShallow } from 'zustand/react/shallow'
import { formatCurrency, formatPercent, formatNumber, formatDate } from '@/utils/format.utility'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts'
import { Portal } from '@/components/ui/Portal'

export const AssetDrawer = memo(function AssetDrawer() {
  const { assets, expandedAssetId, setExpandedAssetId } = useStore(useShallow(s => ({
    assets: s.assets,
    expandedAssetId: s.expandedAssetId,
    setExpandedAssetId: s.setExpandedAssetId,
  })))

  const activeAsset = assets.find(a => a.id === expandedAssetId)

  return (
    <Portal>
      <AnimatePresence>
        {activeAsset && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[1000]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setExpandedAssetId(null)}
            />

            {/* Drawer */}
            <motion.div
              className="fixed top-0 right-0 bottom-0 w-full sm:w-[480px] surface-card rounded-none sm:rounded-l-2xl z-[1001] flex flex-col border-r-0 border-t-0 border-b-0 shadow-2xl overflow-y-auto"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            >
              <div className="flex items-center justify-between p-6 md:p-8 border-b border-[var(--color-border)]">
                <div className="flex items-center gap-4">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-mono font-bold"
                    style={{ background: `${activeAsset.color}18`, border: `1px solid ${activeAsset.color}40`, color: activeAsset.color }}
                  >
                    {activeAsset.symbol.slice(0, 2)}
                  </div>
                  <div>
                    <h2 className="font-sans text-xl font-semibold text-white">{activeAsset.name}</h2>
                    <p className="font-mono text-sm text-[var(--color-text-secondary)]">{activeAsset.symbol}</p>
                  </div>
                </div>
                <button
                  className="btn-icon"
                  onClick={() => setExpandedAssetId(null)}
                  aria-label="Close drawer"
                >
                  ✕
                </button>
              </div>

              <div className="p-6 md:p-8 flex-1 flex flex-col gap-8">
                {/* Price & Change */}
                <div>
                  <p className="font-sans text-xs uppercase tracking-widest text-[var(--color-text-muted)] mb-2">Current Price</p>
                  <div className="flex items-end gap-3 flex-wrap">
                    <p className="font-mono text-4xl font-bold text-white tabular-nums">
                      {formatCurrency(activeAsset.currentPrice)}
                    </p>
                    <p className={`font-mono text-sm font-medium pb-1 ${activeAsset.dailyChangePercent >= 0 ? 'text-[var(--color-accent)]' : 'text-[var(--color-negative)]'}`}>
                      {activeAsset.dailyChangePercent >= 0 ? '+' : ''}{formatPercent(Math.abs(activeAsset.dailyChangePercent))}
                    </p>
                  </div>
                </div>

                {/* Micro Chart */}
                <div className="h-[200px] w-full rounded-xl bg-white/2 p-4 border border-[var(--color-border)]">
                   <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={activeAsset.history}>
                        <XAxis dataKey="date" hide />
                        <YAxis domain={['auto', 'auto']} hide />
                        <Tooltip 
                            contentStyle={{ background: '#161616', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} 
                            itemStyle={{ color: '#fff', fontFamily: 'var(--font-mono)' }}
                            labelStyle={{ color: 'rgba(255,255,255,0.5)', fontFamily: 'var(--font-mono)', fontSize: '12px' }}
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            formatter={(value: any) => [formatCurrency(value as number), 'Price']}
                            labelFormatter={(label) => formatDate(label as number)}
                        />
                        <Line
                          type="monotone"
                          dataKey="price"
                          stroke={activeAsset.color}
                          strokeWidth={2}
                          dot={false}
                          activeDot={{ r: 4, strokeWidth: 0, fill: activeAsset.color }}
                        />
                      </LineChart>
                   </ResponsiveContainer>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'Holdings', value: formatNumber(activeAsset.quantity) + ' ' + activeAsset.symbol },
                    { label: 'Market Value', value: formatCurrency(activeAsset.quantity * activeAsset.currentPrice) },
                    { label: '24h Change', value: formatCurrency(activeAsset.dailyChangeAbsolute) },
                    { label: 'Entry Price', value: formatCurrency(activeAsset.history[0]?.price ?? 0) },
                  ].map(({ label, value }) => (
                    <div key={label} className="rounded-xl p-4 bg-white/4 border border-[var(--color-border)]">
                      <p className="font-sans text-[10px] uppercase tracking-widest text-[var(--color-text-muted)] mb-2">
                        {label}
                      </p>
                      <p className="font-mono text-base font-semibold text-white tabular-nums">{value}</p>
                    </div>
                  ))}
                </div>

                {/* Mock Actions */}
                <div className="mt-8 pt-4 border-t border-white/5 grid grid-cols-2 gap-4 mt-auto">
                   <button className="py-3 rounded-xl font-sans text-sm font-semibold text-black transition-colors cursor-pointer" style={{ backgroundColor: activeAsset.color }}>
                     Buy {activeAsset.symbol}
                   </button>
                   <button className="py-3 rounded-xl font-sans text-sm font-semibold text-white bg-white/5 hover:bg-white/10 transition-colors border border-[var(--color-border)] cursor-pointer">
                     Sell
                   </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </Portal>
  )
})
