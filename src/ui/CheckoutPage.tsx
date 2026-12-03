import { useEffect, useRef, useState, type FormEvent } from 'react'
import { activeAccounts, latestRate } from '../domain/catalog.ts'
import { DOC_TYPES, errorText, paymentLabel, taxLabel } from '../domain/labels.ts'
import { formatRate, formatUsd, formatVes, quoteOrder } from '../domain/money.ts'
import { publicProductBySlug } from '../domain/publicView.ts'
import { PAGE_TITLE_SUFFIX } from '../domain/siteContent.ts'
import { useStore } from '../domain/useStore.ts'
import type { DocType } from '../domain/types.ts'
import { AccountBlock } from './AccountBlock.tsx'
import { Money } from './Money.tsx'
import { Link } from './router.tsx'
import { useRouter } from './useRouter.ts'

export function CheckoutPage({ slug }: { slug: string }) {
  const { state, placeOrder } = useStore()
  const { navigate } = useRouter()
  const product = publicProductBySlug(state, slug)
  const accounts = activeAccounts(state)
  const rate = latestRate(state)
  const [idemKey] = useState(() => crypto.randomUUID())
  const lock = useRef(false)
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? '')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('+58')
  const [docType, setDocType] = useState<DocType>('V')
  const [docNumber, setDocNumber] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    document.title = product ? `Pedido · ${product.name}` : `Pedido · ${PAGE_TITLE_SUFFIX}`
  }, [product])

  if (!product) {
    return (
      <section className="band">
        <h1>Esa pieza no está en esta tienda.</h1>
        <Link to="/" className="btn">Volver al catálogo</Link>
      </section>
    )
  }

  const selected = product
  const account = accounts.find((row) => row.id === accountId) ?? accounts[0]
  const quote = account && rate
    ? quoteOrder({
      priceUsd: selected.priceUsd,
      taxCategory: selected.taxCategory,
      paymentMethod: account.method,
      rate: rate.usdToVes,
      fiscal: state.demoFiscal,
    })
    : null
  const igtfApplies = quote != null && quote.igtfAmountUsd !== '0.00'

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (lock.current || !account || !quote) return
    lock.current = true
    setBusy(true)
    setError('')
    const vehicle = state.ui.vehicle
    const result = await placeOrder({
      productId: selected.id,
      idemKey,
      paymentMethod: account.method,
      customer: { name, phone, docType, docNumber },
      vehicle: vehicle.modelId && vehicle.year ? vehicle : null,
    })
    if (!result.ok) {
      lock.current = false
      setBusy(false)
      setError(errorText(result.error))
      return
    }
    navigate(`/pedido/${result.code}`)
  }

  return (
    <section className="band">
      <h1>Tu pedido</h1>
      <p className="lede">El pedido lleva un solo repuesto. Al confirmar apartamos la pieza por 24 horas.</p>
      {product.available < 1 ? (
        <div className="stack">
          <p className="error" role="alert" data-testid="out-of-stock">Agotado</p>
          <Link to={`/p/${product.slug}`} className="btn">Volver a la pieza</Link>
        </div>
      ) : (
        <form className="checkout" data-testid="checkout-form" onSubmit={onSubmit}>
          <div className="form-grid">
            <label className="field">
              <span>Nombre</span>
              <input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required />
            </label>
            <label className="field">
              <span>Teléfono</span>
              <input value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" autoComplete="tel" required />
            </label>
            <p className="hint">Con código de país, sin espacios. Ejemplo: +584121234567</p>
            <div className="form-row">
              <label className="field">
                <span>Documento</span>
                <select value={docType} onChange={(event) => setDocType(event.target.value as DocType)}>
                  {DOC_TYPES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
              <label className="field">
                <span>Número</span>
                <input value={docNumber} onChange={(event) => setDocNumber(event.target.value)} required />
              </label>
            </div>
            <label className="field">
              <span>Método de pago</span>
              <select value={account?.id ?? ''} onChange={(event) => setAccountId(event.target.value)}>
                {accounts.map((row) => (
                  <option key={row.id} value={row.id}>{paymentLabel(row.method)}</option>
                ))}
              </select>
            </label>
            {error ? <p className="error" role="alert">{error}</p> : null}
          </div>
          <aside className="totals-panel">
            <p className="code">{product.storeCode}</p>
            <h2>{product.name}</h2>
            <p className="muted">{taxLabel(product.taxCategory)}</p>
            {quote ? (
              <dl className="totals">
                <div><dt>Subtotal</dt><dd><Money usd={quote.subtotalUsd} /></dd></div>
                <div><dt>IVA (demo)</dt><dd><Money usd={quote.taxAmountUsd} /></dd></div>
                {igtfApplies ? <div><dt>IGTF (demo)</dt><dd><Money usd={quote.igtfAmountUsd} /></dd></div> : null}
                <div><dt>Tasa BCV (demo)</dt><dd>{formatRate(quote.exchangeRateValue)}</dd></div>
                <div className="grand"><dt>Total</dt><dd><Money usd={quote.totalUsd} ves={quote.totalVes} /></dd></div>
              </dl>
            ) : null}
            {account ? <AccountBlock account={account} /> : null}
            <p className="note">La tasa queda guardada al confirmar. {state.demoFiscal.note}</p>
          </aside>
          <div className="confirm-bar">
            {quote ? (
              <p className="confirm-total">
                <strong>{formatUsd(quote.totalUsd)}</strong>
                <span>{formatVes(quote.totalVes)}</span>
              </p>
            ) : <span />}
            <button className="btn" type="submit" disabled={busy || !account} data-testid="place-order">
              {busy ? 'Confirmando…' : 'Confirmar pedido'}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}
