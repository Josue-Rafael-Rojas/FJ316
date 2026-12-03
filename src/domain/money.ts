import type { DemoFiscal, PaymentMethod, PublicQuote, TaxCategory } from './types.ts'

/** Integer units. scale 2 => cents, scale 4 => rate ticks. No binary float arithmetic. */
export function toUnits(value: string, scale: number): number {
  const raw = value.trim()
  const negative = raw.startsWith('-')
  const [whole, frac = ''] = raw.replace('-', '').split('.')
  const digits = `${frac}${'0'.repeat(scale)}`.slice(0, scale)
  const units = Number(whole || '0') * 10 ** scale + Number(digits || '0')
  return negative ? -units : units
}

export function fromUnits(units: number, scale: number): string {
  const sign = units < 0 ? '-' : ''
  const abs = Math.abs(Math.trunc(units))
  const base = 10 ** scale
  const whole = Math.trunc(abs / base)
  const frac = String(abs % base).padStart(scale, '0')
  return `${sign}${whole}.${frac}`
}

export function parseMoney(input: string): string | null {
  let raw = input.trim().replace(/\s/g, '')
  if (!raw || (raw.includes(',') && raw.includes('.'))) return null
  raw = raw.replace(',', '.')
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) return null
  const units = toUnits(raw, 2)
  if (units <= 0) return null
  return fromUnits(units, 2)
}

export function moneyGreater(left: string, right: string): boolean {
  return toUnits(left, 2) > toUnits(right, 2)
}

function grouped(value: string, scale: number): string {
  const negative = value.startsWith('-')
  const [whole, frac = ''] = value.replace('-', '').split('.')
  const withDots = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  const tail = `${frac}${'0'.repeat(scale)}`.slice(0, scale)
  return `${negative ? '-' : ''}${withDots},${tail}`
}

export function formatUsd(value: string): string {
  return `USD ${grouped(value, 2)}`
}

export function formatVes(value: string): string {
  return `Bs. ${grouped(value, 2)}`
}

export function formatAmount(amount: string, currency: 'VES' | 'USD' | 'USDT'): string {
  if (currency === 'VES') return formatVes(amount)
  if (currency === 'USDT') return `${grouped(amount, 2)} USDT`
  return formatUsd(amount)
}

export function formatRate(value: string): string {
  return grouped(value, 4)
}

function scale2(value: string): string {
  return fromUnits(toUnits(value, 2), 2)
}

export function quoteOrder(input: {
  priceUsd: string
  taxCategory: TaxCategory
  paymentMethod: PaymentMethod
  rate: string
  fiscal: DemoFiscal
}): PublicQuote {
  const subtotal = toUnits(input.priceUsd, 2)
  const ivaPct = input.taxCategory === 'EXEMPT' ? 0 : toUnits(input.fiscal.ivaGeneralPercent, 2)
  const tax = Math.round((subtotal * ivaPct) / 10000)
  const igtfPct = input.fiscal.igtfMethods.includes(input.paymentMethod)
    ? toUnits(input.fiscal.igtfPercent, 2)
    : 0
  const igtf = Math.round(((subtotal + tax) * igtfPct) / 10000)
  const total = subtotal + tax + igtf
  const rateTicks = toUnits(input.rate, 4)
  const ves = Math.round((total * rateTicks) / 10000)
  return {
    subtotalUsd: fromUnits(subtotal, 2),
    taxAmountUsd: fromUnits(tax, 2),
    igtfRate: fromUnits(igtfPct, 2),
    igtfAmountUsd: fromUnits(igtf, 2),
    totalUsd: fromUnits(total, 2),
    exchangeRateValue: fromUnits(rateTicks, 4),
    totalVes: fromUnits(ves, 2),
    taxRate: input.taxCategory === 'EXEMPT' ? '0.00' : scale2(input.fiscal.ivaGeneralPercent),
  }
}
