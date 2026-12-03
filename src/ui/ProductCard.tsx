import { isAccessoryCategory } from '../domain/catalog.ts'
import { stockText, stockTone } from '../domain/labels.ts'
import type { FitStatus } from '../domain/publicView.ts'
import type { PublicProduct } from '../domain/types.ts'
import { useStore } from '../domain/useStore.ts'
import { Money } from './Money.tsx'
import { PartFigure } from './PartFigure.tsx'
import { Link } from './router.tsx'

export function ProductCard({ product, fit }: { product: PublicProduct; fit: FitStatus | null }) {
  const { state } = useStore()
  const universal = isAccessoryCategory(state, product.categoryId) && fit !== 'yes' && fit !== 'no'
  const tone = stockTone(product.available)
  return (
    <Link
      to={`/p/${product.slug}`}
      className={tone === 'out' ? 'card is-out' : 'card'}
      data-testid="product-card"
      data-code={product.storeCode}
    >
      <div className="figure" aria-hidden="true">
        <PartFigure kind={product.illustration} />
        {product.isOriginal ? <span className="badge">Original</span> : null}
      </div>
      <div className="card-body">
        <p className="code">{product.storeCode} · {product.categoryName}</p>
        <h3>{product.name}</h3>
        <Money usd={product.priceUsd} compare={product.compareAtUsd} />
        <p className={`stock ${tone}`}>{stockText(product.available)}</p>
        {fit === 'yes' ? <p className="serves">Le sirve a tu carro</p> : null}
        {universal ? <p className="serves">Accesorio universal</p> : null}
      </div>
    </Link>
  )
}
