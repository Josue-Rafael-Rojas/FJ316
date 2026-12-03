import { latestRate } from './catalog.ts'
import { PAY_CURRENCIES, methodNeedsBank } from './labels.ts'
import { parseMoney, quoteOrder } from './money.ts'
import { normalizeCode } from './publicView.ts'
import type { DocType, PayCurrency, PaymentMethod, StoreState, VehicleSelection } from './types.ts'

const PHONE = /^\+[1-9]\d{7,14}$/
const DOC_TYPES: DocType[] = ['V', 'E', 'J', 'P', 'G']
const METHODS: PaymentMethod[] = ['PAGO_MOVIL', 'TRANSFER_VES', 'ZELLE', 'USDT', 'CASH_USD']

export interface ActionOk<T> {
  state: StoreState
  result: T
}

export interface ActionFail {
  state: StoreState
  result: { ok: false; error: string }
}

function fail(state: StoreState, error: string): ActionFail {
  return { state, result: { ok: false, error } }
}

function orderCode(value: number): string {
  return `PED-${String(value).padStart(6, '0')}`
}

function plusHours(iso: string, hours: number): string {
  return new Date(new Date(iso).getTime() + hours * 60 * 60 * 1000).toISOString()
}

export interface PlaceOrderInput {
  productId: string
  idemKey: string
  requestHash: string
  paymentMethod: PaymentMethod
  customer: { name: string; phone: string; docType: DocType; docNumber: string }
  vehicle: VehicleSelection | null
  ids: { orderId: string; itemId: string; customerId: string; vehicleId: string }
  now: string
}

export function applyPlaceOrder(
  state: StoreState,
  input: PlaceOrderInput,
): ActionOk<{ ok: true; orderId: string; code: string; replay: boolean }> | ActionFail {
  const existing = state.idempotencyKeys.find((row) => row.idemKey === input.idemKey)
  if (existing && existing.requestHash === input.requestHash) {
    const prior = state.orders.find((row) => row.id === existing.resourceId)
    return {
      state,
      result: { ok: true, orderId: existing.resourceId, code: prior?.code ?? '', replay: true },
    }
  }
  if (existing && existing.requestHash !== input.requestHash) return fail(state, 'IDEMPOTENCY_CONFLICT')

  const product = state.products.find((row) => row.id === input.productId && row.active)
  if (!product) return fail(state, 'NOT_FOUND')
  const inventory = state.inventory.find((row) => row.productId === input.productId)
  if (!inventory || inventory.onHand - inventory.reserved < 1) return fail(state, 'OUT_OF_STOCK')
  const rate = latestRate(state)
  if (!rate) return fail(state, 'NOT_FOUND')

  const name = input.customer.name.trim()
  const phone = input.customer.phone.trim()
  const docNumber = input.customer.docNumber.trim()
  const accountOk = state.paymentAccounts.some((row) => row.active && row.method === input.paymentMethod)
  if (
    name.length < 2
    || !PHONE.test(phone)
    || !DOC_TYPES.includes(input.customer.docType)
    || !docNumber
    || !METHODS.includes(input.paymentMethod)
    || !accountOk
  ) {
    return fail(state, 'BAD_CUSTOMER')
  }

  const quoted = quoteOrder({
    priceUsd: product.priceUsd,
    taxCategory: product.taxCategory,
    paymentMethod: input.paymentMethod,
    rate: rate.usdToVes,
    fiscal: state.demoFiscal,
  })
  const nextValue = state.orderCounter + 1
  const code = orderCode(nextValue)
  const expires = plusHours(input.now, 24)
  const priorCustomer = state.customers.find((row) => row.phoneE164 === phone)
  const customerId = priorCustomer?.id ?? input.ids.customerId
  const customer = {
    id: customerId,
    phoneE164: phone,
    name,
    docType: input.customer.docType,
    docNumber,
  }
  const customers = priorCustomer
    ? state.customers.map((row) => (row.id === priorCustomer.id ? customer : row))
    : [...state.customers, customer]

  const vehicle = input.vehicle
  const chosen = vehicle?.modelId && vehicle.year ? vehicle : null
  const customerVehicles = chosen
    ? [...state.customerVehicles, {
      id: input.ids.vehicleId,
      customerId,
      modelId: chosen.modelId ?? 0,
      variantId: chosen.variantId,
      year: chosen.year ?? 0,
    }]
    : state.customerVehicles
  const customerVehicleId = chosen ? input.ids.vehicleId : null

  const order = {
    id: input.ids.orderId,
    code,
    customerId,
    status: 'PENDING_PAYMENT' as const,
    paymentMethod: input.paymentMethod,
    customerVehicleId,
    customerNameSnapshot: name,
    customerDocSnapshot: `${input.customer.docType}-${docNumber}`,
    subtotalUsd: quoted.subtotalUsd,
    taxAmountUsd: quoted.taxAmountUsd,
    igtfRate: quoted.igtfRate,
    igtfAmountUsd: quoted.igtfAmountUsd,
    totalUsd: quoted.totalUsd,
    exchangeRateValue: quoted.exchangeRateValue,
    totalVes: quoted.totalVes,
    reservationExpiresAt: expires,
    createdAt: input.now,
  }
  const item = {
    id: input.ids.itemId,
    orderId: input.ids.orderId,
    productId: product.id,
    storeCodeSnapshot: product.storeCode,
    nameSnapshot: product.name,
    quantity: 1 as const,
    unitPriceUsd: product.priceUsd,
    taxRate: quoted.taxRate,
    lineTotalUsd: product.priceUsd,
  }

  return {
    state: {
      ...state,
      customers,
      customerVehicles,
      orderCounter: nextValue,
      inventory: state.inventory.map((row) => (
        row.productId === input.productId ? { ...row, reserved: row.reserved + 1 } : row
      )),
      orders: [...state.orders, order],
      orderItems: [...state.orderItems, item],
      idempotencyKeys: [...state.idempotencyKeys, {
        idemKey: input.idemKey,
        requestHash: input.requestHash,
        resourceId: input.ids.orderId,
      }],
    },
    result: { ok: true, orderId: input.ids.orderId, code, replay: false },
  }
}

export interface ReportPaymentInput {
  orderId: string
  method: PaymentMethod
  bankCode: string
  referenceRaw: string
  paidAt: string
  amount: string
  currency: PayCurrency
  reportId: string
  now: string
}

export function applyReportPayment(
  state: StoreState,
  input: ReportPaymentInput,
): ActionOk<{ ok: true; reportId: string }> | ActionFail {
  const order = state.orders.find((row) => row.id === input.orderId)
  if (!order) return fail(state, 'NOT_FOUND')
  if (!METHODS.includes(input.method)) return fail(state, 'BAD_METHOD')
  if (!PAY_CURRENCIES.includes(input.currency)) return fail(state, 'BAD_METHOD')
  const amount = parseMoney(input.amount)
  if (!amount) return fail(state, 'BAD_AMOUNT')
  const referenceRaw = input.referenceRaw.trim()
  const referenceNormalized = normalizeCode(referenceRaw)
  if (!referenceNormalized || !input.paidAt) return fail(state, 'BAD_AMOUNT')
  const bankCode = methodNeedsBank(input.method) ? input.bankCode.trim() || null : null
  const clash = state.paymentReports.some((row) =>
    row.method === input.method
    && (row.bankCode || null) === bankCode
    && row.referenceNormalized === referenceNormalized
    && row.paidAt === input.paidAt,
  )
  if (clash) return fail(state, 'DUPLICATE_REFERENCE')
  const report = {
    id: input.reportId,
    orderId: order.id,
    method: input.method,
    bankCode,
    referenceRaw,
    referenceNormalized,
    paidAt: input.paidAt,
    amount,
    currency: input.currency,
    status: 'PENDING' as const,
  }
  return {
    state: { ...state, paymentReports: [...state.paymentReports, report] },
    result: { ok: true, reportId: report.id },
  }
}
