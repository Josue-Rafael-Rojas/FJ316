import { useEffect, useState, type FormEvent } from 'react'
import { activeAccounts, vehicleSummary } from '../domain/catalog.ts'
import {
  PAY_CURRENCIES,
  defaultCurrency,
  errorText,
  methodNeedsBank,
  orderStatusLabel,
  paymentLabel,
  paymentStatusLabel,
} from '../domain/labels.ts'
import { formatAmount, formatRate } from '../domain/money.ts'
import { PAGE_TITLE_SUFFIX } from '../domain/siteContent.ts'
import { useStore } from '../domain/useStore.ts'
import type { PayCurrency, PaymentMethod, StoreState } from '../domain/types.ts'
import { AccountBlock } from './AccountBlock.tsx'
import { Money } from './Money.tsx'
import { Link } from './router.tsx'

export function OrderPage({ code }: { code: string }) {
  const { state } = useStore()
  const order = state.orders.find((row) => row.code === code)

  useEffect(() => {
    document.title = order ? `${order.code} · ${PAGE_TITLE_SUFFIX}` : `Pedido · ${PAGE_TITLE_SUFFIX}`
  }, [order])

  if (!order) {
    return (
      <section className="band">
        <h1>Ese pedido no está en esta tienda.</h1>
        <p className="lede">Si recargaste la página, el pedido de demostración se borró.</p>
        <Link to="/" className="btn">Volver al catálogo</Link>
      </section>
    )
  }

  return <Receipt order={order} state={state} />
}

function Receipt({ order, state }: { order: StoreState['orders'][number]; state: StoreState }) {
  const items = state.orderItems.filter((row) => row.orderId === order.id)
  const reports = state.paymentReports.filter((row) => row.orderId === order.id)
  const customer = state.customers.find((row) => row.id === order.customerId)
  const vehicle = state.customerVehicles.find((row) => row.id === order.customerVehicleId)
  const vehicleLabel = vehicle
    ? vehicleSummary(state, { vehicleType: 'CAR', makeId: null, modelId: vehicle.modelId, year: vehicle.year, variantId: vehicle.variantId })
    : ''
  const account = state.paymentAccounts.find((row) => row.active && row.method === order.paymentMethod)
  const blocked = reports.some((row) => row.status === 'PENDING')
  const when = new Date(order.reservationExpiresAt)
  const until = Number.isNaN(when.getTime())
    ? order.reservationExpiresAt
    : new Intl.DateTimeFormat('es-VE', { dateStyle: 'medium', timeStyle: 'short' }).format(when)

  return (
    <section className="band order">
      <p className="kicker kicker-ink">Pedido</p>
      <h1 data-testid="order-code">{order.code}</h1>
      <p className="tag" data-testid="order-status" data-status={order.status}>{orderStatusLabel(order.status)}</p>
      <p className="lede">La pieza quedó apartada hasta {until}. Reporta el pago cuando lo hagas.</p>
      <div className="order-grid">
        <div className="totals-panel">
          <h2>{order.customerNameSnapshot}</h2>
          <p>{order.customerDocSnapshot}</p>
          {customer ? <p className="muted">{customer.phoneE164}</p> : null}
          {vehicleLabel ? <p className="muted">{vehicleLabel}</p> : null}
          <p className="muted">{paymentLabel(order.paymentMethod)}</p>
          <ul className="lines">
            {items.map((item) => (
              <li key={item.id}>
                <span>{item.storeCodeSnapshot} · {item.nameSnapshot}</span>
                <span>× {item.quantity}</span>
              </li>
            ))}
          </ul>
          <dl className="totals">
            <div><dt>Subtotal</dt><dd><Money usd={order.subtotalUsd} /></dd></div>
            <div><dt>IVA (demo)</dt><dd><Money usd={order.taxAmountUsd} /></dd></div>
            {order.igtfAmountUsd !== '0.00' ? <div><dt>IGTF (demo)</dt><dd><Money usd={order.igtfAmountUsd} /></dd></div> : null}
            <div><dt>Tasa BCV (demo)</dt><dd>{formatRate(order.exchangeRateValue)}</dd></div>
            <div className="grand"><dt>Total</dt><dd><Money usd={order.totalUsd} ves={order.totalVes} /></dd></div>
          </dl>
          {account ? <AccountBlock account={account} /> : null}
        </div>
        <div className="stack">
          {reports.map((report) => (
            <p key={report.id} className="account" data-testid="payment-status" data-status={report.status}>
              Comprobante {paymentStatusLabel(report.status)} · {report.referenceRaw} · {formatAmount(report.amount, report.currency)}
            </p>
          ))}
          {blocked ? null : (
            <PaymentForm order={order} accounts={activeAccounts(state)} />
          )}
          <Link to="/" className="back">Seguir viendo repuestos</Link>
        </div>
      </div>
    </section>
  )
}

function PaymentForm({
  order,
  accounts,
}: {
  order: StoreState['orders'][number]
  accounts: StoreState['paymentAccounts']
}) {
  const { reportPayment } = useStore()
  const suggested = accounts.some((row) => row.method === order.paymentMethod)
    ? order.paymentMethod
    : accounts[0]?.method ?? 'PAGO_MOVIL'
  const [method, setMethod] = useState<PaymentMethod>(suggested)
  const [currency, setCurrency] = useState<PayCurrency>(defaultCurrency(suggested))
  const [amount, setAmount] = useState(defaultCurrency(suggested) === 'VES' ? order.totalVes : order.totalUsd)
  const account = accounts.find((row) => row.method === method)
  const [bankCode, setBankCode] = useState(account?.bankCode ?? '')
  const [reference, setReference] = useState('')
  const [paidAt, setPaidAt] = useState(() => new Date().toISOString().slice(0, 10))
  const [error, setError] = useState('')

  function amountFor(next: PayCurrency) {
    return next === 'VES' ? order.totalVes : order.totalUsd
  }

  function changeMethod(next: PaymentMethod) {
    setMethod(next)
    const nextAccount = accounts.find((row) => row.method === next)
    setBankCode(nextAccount?.bankCode ?? '')
    const nextCurrency = defaultCurrency(next)
    setCurrency(nextCurrency)
    setAmount(amountFor(nextCurrency))
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const result = reportPayment({
      orderId: order.id,
      method,
      bankCode,
      referenceRaw: reference,
      paidAt,
      amount,
      currency,
    })
    if (!result.ok) setError(errorText(result.error))
  }

  return (
    <form className="totals-panel form-grid" onSubmit={submit}>
      <h2>Reportar pago</h2>
      <p className="lede">El comprobante queda por revisar. El pedido sigue pendiente de pago.</p>
      <label className="field">
        <span>Método</span>
        <select value={method} onChange={(event) => changeMethod(event.target.value as PaymentMethod)}>
          {accounts.map((row) => (
            <option key={row.id} value={row.method}>{paymentLabel(row.method)}</option>
          ))}
        </select>
      </label>
      {methodNeedsBank(method) ? (
        <label className="field">
          <span>Banco</span>
          <input value={bankCode} onChange={(event) => setBankCode(event.target.value)} required />
        </label>
      ) : null}
      <label className="field">
        <span>Referencia</span>
        <input value={reference} onChange={(event) => setReference(event.target.value)} required />
      </label>
      <div className="form-row">
        <label className="field">
          <span>Fecha</span>
          <input type="date" value={paidAt} onChange={(event) => setPaidAt(event.target.value)} required />
        </label>
        <label className="field">
          <span>Moneda</span>
          <select value={currency} onChange={(event) => {
            const next = event.target.value as PayCurrency
            setCurrency(next)
            setAmount(amountFor(next))
          }}>
            {PAY_CURRENCIES.map((code) => <option key={code} value={code}>{code}</option>)}
          </select>
        </label>
      </div>
      <label className="field">
        <span>Monto</span>
        <input value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="decimal" required />
      </label>
      {error ? <p className="error" role="alert">{error}</p> : null}
      <button className="btn" type="submit" data-testid="report-payment">Reportar pago</button>
    </form>
  )
}
