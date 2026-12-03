import { formatVes } from './money.ts'
import type { StoreState } from './types.ts'

export function whatsappUrl(phoneE164: string, message?: string): string {
  const base = `https://wa.me/${phoneE164.replace(/\D/g, '')}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

export function rateHeadline(rate: StoreState['exchangeRates'][number] | null): string {
  if (!rate) return ''
  const [year, month, day] = rate.effectiveDate.split('-')
  return `Tasa BCV ${day}/${month}/${year}: ${formatVes(rate.usdToVes)} por USD (demo)`
}
