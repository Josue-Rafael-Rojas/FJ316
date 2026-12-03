import { useEffect } from 'react'
import { isAccessoryCategory, vehicleSummary } from '../domain/catalog.ts'
import { stockText, stockTone, taxLabel } from '../domain/labels.ts'
import { PAGE_TITLE_SUFFIX } from '../domain/siteContent.ts'
import { productFit, publicProductBySlug, type FitStatus } from '../domain/publicView.ts'
import { useStore } from '../domain/useStore.ts'
import { Money } from './Money.tsx'
import { PartFigure } from './PartFigure.tsx'
import { Link } from './router.tsx'
import { VehiclePicker } from './VehiclePicker.tsx'

export function ProductPage({ slug }: { slug: string }) {
  const { state } = useStore()
  const product = publicProductBySlug(state, slug)

  useEffect(() => {
    document.title = product ? `${product.name} · ${PAGE_TITLE_SUFFIX}` : `Pieza no encontrada · ${PAGE_TITLE_SUFFIX}`
  }, [product])

  if (!product) {
    return (
      <section className="band">
        <h1>Esa pieza no está en esta tienda.</h1>
        <p className="lede">Vuelve al catálogo y busca por el código de la tienda.</p>
        <Link to="/" className="btn">Volver al catálogo</Link>
      </section>
    )
  }

  const vehicle = state.ui.vehicle
  const summary = vehicleSummary(state, vehicle)
  const hasVehicle = Boolean(vehicle.modelId && vehicle.year)
  const fit = productFit(state, product.id, vehicle)

  return (
    <article className="product">
      <div className={product.images.length > 1 ? 'figures two' : 'figures'}>
        {(product.images.length ? product.images : [{ id: 'empty', sortOrder: 0 }]).map((image, index) => (
          <div className="figure figure-lg" key={image.id} aria-hidden="true">
            <PartFigure kind={product.illustration} frame={index} />
          </div>
        ))}
      </div>
      <div className="product-copy">
        <p className="code">{product.storeCode}</p>
        <h1>{product.name}</h1>
        <p className="muted">{product.categoryName}</p>
        <p className="tag">{product.isOriginal ? 'Original' : 'Alternativo'}</p>
        <Money usd={product.priceUsd} compare={product.compareAtUsd} />
        <p className="muted">{taxLabel(product.taxCategory)}</p>
        <p
          className={`stock ${stockTone(product.available)}`}
          data-testid="available"
        >
          {stockText(product.available)}
        </p>
        {product.available < 1 ? (
          <button type="button" className="btn" disabled data-testid="out-of-stock">Agotado</button>
        ) : (
          <Link className="btn" to={`/checkout/${product.slug}`}>Comprar</Link>
        )}
        <section className="fit-block">
          <h2>¿Le sirve a tu vehículo?</h2>
          <p className="lede">Compara la pieza con el carro que elegiste.</p>
          {summary ? <p className="summary">{summary}</p> : null}
          <p className={`fit ${hasVehicle ? fit : 'unknown'}`} data-testid="fit" data-fit={hasVehicle ? fit : 'unknown'}>
            {fitCopy(fit, hasVehicle, isAccessoryCategory(state, product.categoryId))}
          </p>
          <details>
            <summary>Elegir vehículo</summary>
            <VehiclePicker />
          </details>
        </section>
        <Link to="/#catalogo" className="back">Volver al catálogo</Link>
      </div>
    </article>
  )
}

function fitCopy(status: FitStatus, hasVehicle: boolean, accessory: boolean): string {
  if (accessory && status !== 'yes' && status !== 'no') return 'Es un accesorio universal: le sirve a cualquier carro.'
  if (!hasVehicle) return 'Elige tu vehículo para saber si le queda.'
  if (status === 'yes') return 'Sí, le sirve a tu vehículo.'
  if (status === 'no') return 'No le sirve a ese vehículo. Si es para otro carro, puedes comprarla igual.'
  return 'No tenemos ficha de compatibilidad para esta pieza.'
}
