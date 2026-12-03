import { useEffect, useRef, useState } from 'react'
import { SORT_OPTIONS, parentCategories, sortProducts, vehicleShortLabel, type SortKey } from '../domain/catalog.ts'
import { productCountLabel } from '../domain/labels.ts'
import { listStorefrontProducts, productFit } from '../domain/publicView.ts'
import { useStore } from '../domain/useStore.ts'
import { Icon } from './Icon.tsx'
import { Link } from './router.tsx'
import { ProductCard } from './ProductCard.tsx'

const FILTER_DIM_MS = 180

export function CatalogSection() {
  const { state, setQuery } = useStore()
  const [sortKey, setSortKey] = useState<SortKey>('relevance')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const vehicle = state.ui.vehicle
  const products = sortProducts(
    listStorefrontProducts(state, { categoryId: state.ui.categoryId, vehicle, query: state.ui.query }),
    sortKey,
  )
  const dim = useFilterDim([state.ui.categoryId, vehicle.makeId, vehicle.modelId, vehicle.year, vehicle.variantId, sortKey].join('|'))
  const hasVehicle = Boolean(vehicle.modelId && vehicle.year)

  return (
    <section className="section catalog" id="catalogo" aria-labelledby="catalogo-title">
      <div className="wrap">
        <div className="catalog-head">
          <div>
            <p className="kicker kicker-ink">Catálogo</p>
            <h2 id="catalogo-title" className="section-title">Repuestos y accesorios</h2>
          </div>
          <button
            type="button"
            className="btn btn-outline filters-toggle"
            aria-expanded={filtersOpen}
            aria-controls="catalog-filters"
            onClick={() => setFiltersOpen((open) => !open)}
          >
            <Icon name="filter" />{filtersOpen ? 'Ocultar filtros' : 'Filtros'}
          </button>
        </div>
        <div className="catalog-layout">
          <CatalogFilters open={filtersOpen} />
          <div className="catalog-main">
            <div className="catalog-toolbar">
              <p className="count" aria-live="polite" data-testid="result-count">{productCountLabel(products.length)}</p>
              {state.ui.query ? (
                <p className="active-query">
                  Búsqueda: <strong>{state.ui.query}</strong>
                  <button type="button" className="text-btn" onClick={() => setQuery('')}>Quitar</button>
                </p>
              ) : null}
              <label className="sort">
                <span>Ordenar</span>
                <select value={sortKey} onChange={(event) => setSortKey(event.target.value as SortKey)} data-testid="sort">
                  {SORT_OPTIONS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select>
              </label>
            </div>
            {products.length === 0 ? (
              <div className="empty" data-testid="empty">
                <p><strong>Ninguna pieza coincide.</strong> Prueba con otra palabra o quita el filtro de vehículo.</p>
                <Link to="/#vehiculo" className="text-btn">Cambiar vehículo</Link>
              </div>
            ) : (
              <ul className={dim ? 'catalog-grid is-dim' : 'catalog-grid'}>
                {products.map((product) => (
                  <li key={product.id}>
                    <ProductCard product={product} fit={hasVehicle ? productFit(state, product.id, vehicle) : null} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function CatalogFilters({ open }: { open: boolean }) {
  const { state, setCategoryId, setVehicle } = useStore()
  const selected = state.ui.categoryId
  const vehicleLabel = vehicleShortLabel(state, state.ui.vehicle)
  const parents = parentCategories(state)
  const selectedParentId = state.categories.find((row) => row.id === selected)?.parentId ?? selected
  const children = state.categories.filter((row) => row.parentId != null && row.parentId === selectedParentId)
  const clearVehicle = () => setVehicle({ ...state.ui.vehicle, makeId: null, modelId: null, year: null, variantId: null })

  return (
    <aside id="catalog-filters" className={open ? 'filters is-open' : 'filters'} aria-label="Filtros del catálogo">
      <p className="filters-title">Categoría</p>
      <ul className="filter-list">
        <li>
          <button type="button" aria-pressed={selected == null} onClick={() => setCategoryId(null)}>Todas</button>
        </li>
        {parents.map((category) => (
          <li key={category.id}>
            <button type="button" aria-pressed={selected === category.id} onClick={() => setCategoryId(category.id)}>
              {category.name}
            </button>
            {category.id === selectedParentId && children.length ? (
              <ul className="filter-sublist">
                {children.map((child) => (
                  <li key={child.id}>
                    <button type="button" aria-pressed={selected === child.id} onClick={() => setCategoryId(child.id)}>
                      {child.name}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>
      <p className="filters-title">Vehículo</p>
      {vehicleLabel ? (
        <div className="filter-vehicle">
          <p>{vehicleLabel}</p>
          <button type="button" className="text-btn" onClick={clearVehicle}>Quitar vehículo</button>
        </div>
      ) : (
        <Link to="/#vehiculo" className="text-btn">Elegir mi vehículo</Link>
      )}
    </aside>
  )
}

function useFilterDim(filterKey: string): boolean {
  const [dim, setDim] = useState(false)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    setDim(true)
    const timer = window.setTimeout(() => setDim(false), FILTER_DIM_MS)
    return () => window.clearTimeout(timer)
  }, [filterKey])
  return dim
}
