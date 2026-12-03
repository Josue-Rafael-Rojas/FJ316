import { createContext, useContext } from 'react'
import type { DocType, PayCurrency, PaymentMethod, StoreState, VehicleSelection } from './types.ts'

export interface PlaceOrderRequest {
  productId: string
  idemKey: string
  paymentMethod: PaymentMethod
  customer: { name: string; phone: string; docType: DocType; docNumber: string }
  vehicle: VehicleSelection | null
}

export interface ReportPaymentRequest {
  orderId: string
  method: PaymentMethod
  bankCode: string
  referenceRaw: string
  paidAt: string
  amount: string
  currency: PayCurrency
}

export type PlaceOrderResult =
  | { ok: true; orderId: string; code: string; replay: boolean }
  | { ok: false; error: string }

export type ReportPaymentResult = { ok: true; reportId: string } | { ok: false; error: string }

export interface StoreApi {
  state: StoreState
  setVehicle: (vehicle: VehicleSelection) => void
  setCategoryId: (categoryId: number | null) => void
  setQuery: (query: string) => void
  placeOrder: (placeOrderRequest: PlaceOrderRequest) => Promise<PlaceOrderResult>
  reportPayment: (reportPaymentRequest: ReportPaymentRequest) => ReportPaymentResult
}

export const StoreContext = createContext<StoreApi | null>(null)

export function useStore(): StoreApi {
  const value = useContext(StoreContext)
  if (!value) throw new Error('useStore fuera del proveedor')
  return value
}
