// ─────────────────────────────────────────────────────────────────────────────
// format.utility.ts — Number and currency formatters
// ─────────────────────────────────────────────────────────────────────────────

const USD = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const USD_COMPACT = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

const PCT = new Intl.NumberFormat('en-US', {
  style: 'percent',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: 'always',
})

const NUM = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 6,
})

export function formatCurrency(value: number): string {
  return USD.format(value)
}

export function formatCurrencyCompact(value: number): string {
  return USD_COMPACT.format(value)
}

export function formatPercent(value: number): string {
  return PCT.format(value / 100)
}

export function formatNumber(value: number): string {
  return NUM.format(value)
}

export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

/**
 * Splits a currency string into its integer and decimal parts
 * for the rolling digit animation.
 */
export function splitCurrencyParts(value: number): {
  sign: string
  integer: string
  decimal: string
} {
  const formatted = USD.format(Math.abs(value))
  const [integer, decimal] = formatted.replace('$', '').split('.')
  return {
    sign: value < 0 ? '-$' : '$',
    integer: integer.replace(/,/g, ','),
    decimal: decimal ?? '00',
  }
}
