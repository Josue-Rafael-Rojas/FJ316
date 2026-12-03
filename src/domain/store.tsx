import { useCallback, useState, type ReactNode } from 'react'
import { applyPlaceOrder, applyReportPayment, type PlaceOrderInput, type ReportPaymentInput } from './actions.ts'
import { sha256Hex } from './hash.ts'
import { createSeed } from './seed.ts'
import type { VehicleSelection } from './types.ts'
import { StoreContext, type PlaceOrderRequest, type PlaceOrderResult, type ReportPaymentRequest, type ReportPaymentResult } from './useStore.ts'


export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(createSeed)

  const setVehicle = useCallback((vehicle: VehicleSelection) => {
    setState((prev) => ({ ...prev, ui: { ...prev.ui, vehicle } }))
  }, [])

  const setCategoryId = useCallback((categoryId: number | null) => {
    setState((prev) => ({ ...prev, ui: { ...prev.ui, categoryId } }))
  }, [])

  const setQuery = useCallback((query: string) => {
    setState((prev) => ({ ...prev, ui: { ...prev.ui, query } }))
  }, [])

  const placeOrder = useCallback(async (placeOrderRequest: PlaceOrderRequest): Promise<PlaceOrderResult> => {
    const now = new Date().toISOString()
    const requestHash = await sha256Hex(JSON.stringify({
      productId: placeOrderRequest.productId,
      phone: placeOrderRequest.customer.phone,
      paymentMethod: placeOrderRequest.paymentMethod,
      docType: placeOrderRequest.customer.docType,
      docNumber: placeOrderRequest.customer.docNumber,
      name: placeOrderRequest.customer.name,
    }))
    const ids = {
      orderId: crypto.randomUUID(),
      itemId: crypto.randomUUID(),
      customerId: crypto.randomUUID(),
      vehicleId: crypto.randomUUID(),
    }
    const payload: PlaceOrderInput = { ...placeOrderRequest, now, requestHash, ids }
    let result: PlaceOrderResult = { ok: false, error: 'NOT_FOUND' }
    setState((prev) => {
      const applied = applyPlaceOrder(prev, payload)
      result = applied.result
      return applied.state
    })
    return result
  }, [])

  const reportPayment = useCallback((reportPaymentRequest: ReportPaymentRequest): ReportPaymentResult => {
    const payload: ReportPaymentInput = {
      ...reportPaymentRequest,
      now: new Date().toISOString(),
      reportId: crypto.randomUUID(),
    }
    let result: ReportPaymentResult = { ok: false, error: 'NOT_FOUND' }
    setState((prev) => {
      const applied = applyReportPayment(prev, payload)
      result = applied.result
      return applied.state
    })
    return result
  }, [])

  return (
    <StoreContext value={{ state, setVehicle, setCategoryId, setQuery, placeOrder, reportPayment }}>
      {children}
    </StoreContext>
  )
}

