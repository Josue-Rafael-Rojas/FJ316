import type { DocType, OrderStatus, PaymentMethod, PaymentReportStatus, PayCurrency, Transmission } from './types.ts'

export const DOC_TYPES: [DocType, string][] = [
  ['V', 'V · cédula'],
  ['E', 'E · extranjero'],
  ['J', 'J · RIF'],
  ['P', 'P · pasaporte'],
  ['G', 'G · gobierno'],
]

export const PAY_CURRENCIES: PayCurrency[] = ['VES', 'USD', 'USDT']

export const TRANSMISSION: Record<Transmission, string> = {
  MANUAL: 'manual',
  AUTOMATIC: 'automática',
  CVT: 'CVT',
  SEMI: 'semi',
}

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  PAGO_MOVIL: 'Pago móvil',
  TRANSFER_VES: 'Transferencia',
  ZELLE: 'Zelle',
  USDT: 'USDT',
  CASH_USD: 'Efectivo USD',
}

const BANKS: Record<string, string> = {
  '0102': 'Banco de Venezuela',
  '0134': 'Banesco',
}

const ACCOUNT_FIELDS: Record<string, string> = {
  phone: 'Teléfono',
  holder: 'Titular',
  account: 'Cuenta',
  email: 'Correo',
}

const ERRORS: Record<string, string> = {
  OUT_OF_STOCK: 'No queda existencia. No apartamos la pieza.',
  IDEMPOTENCY_CONFLICT: 'Esa confirmación ya se usó con otros datos.',
  NOT_FOUND: 'No encontramos eso en esta tienda.',
  DUPLICATE_REFERENCE: 'Esa referencia ya fue reportada.',
  BAD_AMOUNT: 'Revisa el monto, la referencia y la fecha.',
  BAD_CUSTOMER: 'Revisa el teléfono, el nombre y el documento.',
  BAD_METHOD: 'Ese método de pago no está en la tienda.',
}

export function paymentLabel(method: PaymentMethod): string {
  return PAYMENT_LABELS[method]
}

export function paymentHint(method: PaymentMethod): string {
  if (method === 'PAGO_MOVIL') return 'Paga con pago móvil a esta línea y guarda la referencia.'
  if (method === 'TRANSFER_VES') return 'Transfiere los bolívares a esta cuenta y guarda la referencia.'
  if (method === 'ZELLE') return 'Envía los dólares por Zelle y guarda la referencia.'
  if (method === 'USDT') return 'Envía el USDT a la cuenta de la tienda y guarda la referencia.'
  return 'El efectivo en dólares se entrega en el local.'
}

export function bankLabel(code: string | null): string {
  if (!code) return ''
  return BANKS[code] ? `${code} · ${BANKS[code]}` : code
}

export function accountFieldLabel(key: string): string {
  return ACCOUNT_FIELDS[key] ?? key
}

export function methodNeedsBank(method: PaymentMethod): boolean {
  return method === 'PAGO_MOVIL' || method === 'TRANSFER_VES'
}

export function defaultCurrency(method: PaymentMethod): PayCurrency {
  if (method === 'USDT') return 'USDT'
  if (method === 'ZELLE' || method === 'CASH_USD') return 'USD'
  return 'VES'
}

export function errorText(code: string): string {
  return ERRORS[code] ?? 'No se pudo completar.'
}

export function taxLabel(category: 'GENERAL' | 'EXEMPT'): string {
  return category === 'EXEMPT' ? 'Exento de IVA' : 'IVA general (demo)'
}

export function orderStatusLabel(status: OrderStatus): string {
  if (status === 'PENDING_PAYMENT') return 'Pendiente de pago'
  return status
}

export function paymentStatusLabel(status: PaymentReportStatus): string {
  if (status === 'PENDING') return 'Por revisar'
  return status
}

export function stockText(available: number): string {
  if (available < 1) return 'Agotado'
  if (available === 1) return '1 disponible'
  return `${available} disponibles`
}

export function stockTone(available: number): 'out' | 'low' | 'ok' {
  if (available < 1) return 'out'
  if (available === 1) return 'low'
  return 'ok'
}

export function productCountLabel(count: number): string {
  return count === 1 ? '1 producto' : `${count} productos`
}
