import { countByParentCategory, parentCategories } from '../domain/catalog.ts'
import { productCountLabel } from '../domain/labels.ts'
import { illustrationForSlug } from '../domain/seed.ts'
import { useStore } from '../domain/useStore.ts'
import { PartFigure } from './PartFigure.tsx'
import { useCatalogNavigation } from './useCatalogNavigation.ts'

export function CategoryGrid() {
  const { state } = useStore()
  const { showCategory } = useCatalogNavigation()
  const counts = countByParentCategory(state)
  return (
    <section className="section categories" id="categorias" aria-labelledby="categorias-title">
      <div className="wrap">
        <p className="kicker kicker-ink">Categorías</p>
        <h2 id="categorias-title" className="section-title">Empieza por el sistema.</h2>
        <ul className="category-grid">
          {parentCategories(state).map((category) => (
            <li key={category.id}>
              <button type="button" className="category-tile" onClick={() => showCategory(category.id)} data-testid="category-tile">
                <span className="category-art" aria-hidden="true">
                  <PartFigure kind={illustrationForSlug(category.slug)} />
                </span>
                <span className="category-name">{category.name}</span>
                <span className="category-count">{productCountLabel(counts.get(category.id) ?? 0)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
