// ─────────────────────────────────────────────────────────────────────────────
// math.utility.ts — Core financial math engine for VANTAGE
// ─────────────────────────────────────────────────────────────────────────────

export interface DataPoint {
  timestamp: number
  price: number
  date: string
}

export interface AssetConfig {
  symbol: string
  name: string
  initialPrice: number
  drift: number      // μ — annualized drift
  volatility: number // σ — annualized volatility
  quantity: number
  color: string
}

// Asset configurations with realistic GBM parameters
export const ASSET_CONFIGS: AssetConfig[] = [
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    initialPrice: 42000,
    drift: 0.80,
    volatility: 0.75,
    quantity: 0.85,
    color: '#F7931A',
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    initialPrice: 2800,
    drift: 0.65,
    volatility: 0.82,
    quantity: 4.2,
    color: '#627EEA',
  },
  {
    symbol: 'AAPL',
    name: 'Apple Inc.',
    initialPrice: 185,
    drift: 0.18,
    volatility: 0.22,
    quantity: 35,
    color: '#A8B3CF',
  },
  {
    symbol: 'GOLD',
    name: 'Gold',
    initialPrice: 2050,
    drift: 0.12,
    volatility: 0.15,
    quantity: 2.5,
    color: '#FFD700',
  },
  {
    symbol: 'TSLA',
    name: 'Tesla, Inc.',
    initialPrice: 240,
    drift: 0.45,
    volatility: 0.95,
    quantity: 12,
    color: '#CC0000',
  },
]

/**
 * Geometric Brownian Motion simulator.
 * dS = S(μ dt + σ √dt Z)  where Z ~ N(0,1)
 *
 * @param initialPrice  Starting price S₀
 * @param drift         Annualized µ
 * @param volatility    Annualized σ
 * @param days          Number of trading days to simulate
 * @param seed          Deterministic seed offset for reproducibility
 */
export function generateGBM(
  initialPrice: number,
  drift: number,
  volatility: number,
  days: number = 365,
  seed: number = 1,
): DataPoint[] {
  const dt = 1 / 252 // 252 trading days per year
  const sqrtDt = Math.sqrt(dt)
  const points: DataPoint[] = []

  let price = initialPrice
  const baseDate = new Date('2025-01-01')

  // Seeded pseudo-random — mulberry32
  let s = seed * 1779033703 + 1
  const rand = (): number => {
    s = Math.imul(s ^ (s >>> 15), s | 1)
    s ^= s + Math.imul(s ^ (s >>> 7), s | 61)
    return ((s ^ (s >>> 14)) >>> 0) / 4294967296
  }

  // Box-Muller transform for normal distribution
  const randn = (): number => {
    const u1 = rand()
    const u2 = rand()
    return Math.sqrt(-2 * Math.log(u1 + 1e-10)) * Math.cos(2 * Math.PI * u2)
  }

  for (let i = 0; i < days; i++) {
    const date = new Date(baseDate)
    date.setDate(baseDate.getDate() + i)

    points.push({
      timestamp: date.getTime(),
      price: Math.max(price, 0.01),
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    })

    const drift_component = (drift - 0.5 * volatility ** 2) * dt
    const diffusion_component = volatility * sqrtDt * randn()
    price = price * Math.exp(drift_component + diffusion_component)
  }

  return points
}

/**
 * Future Value of an Ordinary Annuity
 * FV = PMT × ((1 + r)ⁿ - 1) / r
 *
 * @param monthlyContribution PMT — monthly payment
 * @param annualYield         Annual interest rate (e.g. 0.08 for 8%)
 * @param years               Investment horizon in years
 */
export function calcFutureValue(
  monthlyContribution: number,
  annualYield: number,
  years: number,
): number {
  if (annualYield === 0) return monthlyContribution * years * 12
  const r = annualYield / 12
  const n = years * 12
  return monthlyContribution * ((Math.pow(1 + r, n) - 1) / r)
}

/**
 * Generate projection data points for the "shadow area" chart overlay.
 * Returns monthly price milestones for the annuity curve.
 */
export function generateProjectionPoints(
  currentValue: number,
  monthlyContribution: number,
  annualYield: number,
  years: number,
): DataPoint[] {
  const points: DataPoint[] = []
  const r = annualYield / 12
  const baseDate = new Date()
  baseDate.setDate(1)

  for (let month = 0; month <= years * 12; month++) {
    const date = new Date(baseDate)
    date.setMonth(baseDate.getMonth() + month)

    let fv: number
    if (annualYield === 0) {
      fv = currentValue + monthlyContribution * month
    } else {
      fv =
        currentValue * Math.pow(1 + r, month) +
        monthlyContribution * ((Math.pow(1 + r, month) - 1) / r)
    }

    points.push({
      timestamp: date.getTime(),
      price: fv,
      date: date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
    })
  }

  return points
}

/**
 * Calculate total portfolio value from asset holdings.
 */
export function calcPortfolioValue(
  assets: Array<{ quantity: number; currentPrice: number }>,
): number {
  return assets.reduce((sum, a) => sum + a.quantity * a.currentPrice, 0)
}

/**
 * Calculate 24h change percentage for an asset given its history.
 */
export function calcDailyChange(history: DataPoint[]): {
  absolute: number
  percent: number
} {
  if (history.length < 2) return { absolute: 0, percent: 0 }
  const today = history[history.length - 1].price
  const yesterday = history[history.length - 2].price
  const absolute = today - yesterday
  const percent = (absolute / yesterday) * 100
  return { absolute, percent }
}
