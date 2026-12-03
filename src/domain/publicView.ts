import { categoryMatches } from './catalog.ts'
import { illustrationForSlug } from './seed.ts'
import type { PublicProduct, StoreState, VehicleSelection } from './types.ts'

const FORBIDDEN = [
  'partId',
  'costUsd',
  'codeRaw',
  'codeNormalized',
  'storageKey',
  'internationalCode',
  'internationalCodeNormalized',
] as const

export function normalizeCode(value: string): string {
  return value.toUpperCase().replace(/[\s-]+/g, '')
}

function yearIn(range: [number, number], year: number): boolean {
  return year >= range[0] && year <= range[1]
}

export type FitStatus = 'yes' | 'no' | 'unknown'

function compatibilityStatus(state: StoreState, product: StoreState['products'][number], vehicle: VehicleSelection | null): FitStatus {
  if (!vehicle?.modelId || !vehicle.year) return 'unknown'
  const rows: { modelId: number; variantId: number | null; years: [number, number] }[] = []
  if (product.partId) {
    for (const row of state.partCompatibility) {
      if (row.partId === product.partId) rows.push(row)
    }
  }
  for (const row of state.productCompatibility) {
    if (row.productId === product.id) rows.push(row)
  }
  if (!rows.length) return 'unknown'
  const year = Number(vehicle.year)
  const ok = rows.some((row) => {
    if (row.modelId !== vehicle.modelId) return false
    if (!yearIn(row.years, year)) return false
    if (row.variantId != null && row.variantId !== vehicle.variantId) return false
    return true
  })
  return ok ? 'yes' : 'no'
}

export function productFit(state: StoreState, productId: string, vehicle: VehicleSelection | null): FitStatus {
  const product = state.products.find((row) => row.id === productId)
  if (!product) return 'unknown'
  return compatibilityStatus(state, product, vehicle)
}

function seal(view: PublicProduct): PublicProduct {
  for (const key of FORBIDDEN) {
    if (Object.prototype.hasOwnProperty.call(view, key)) {
      throw new Error(`El DTO público no puede incluir ${key}`)
    }
  }
  return view
}

export function toPublicProduct(state: StoreState, product: StoreState['products'][number]): PublicProduct {
  const images = state.productImages
    .filter((img) => img.productId === product.id && img.reviewStatus === state.publishedImageStatus)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((img) => ({ id: img.id, sortOrder: img.sortOrder }))
  const inventory = state.inventory.find((row) => row.productId === product.id)
  const category = state.categories.find((row) => row.id === product.categoryId)
  const parent = state.categories.find((row) => row.id === category?.parentId)
  const categoryName = category ? (parent ? `${parent.name} · ${category.name}` : category.name) : ''
  return seal({
    id: product.id,
    tenantId: state.tenantId,
    categoryId: product.categoryId,
    categoryName,
    storeCode: product.storeCode,
    name: product.name,
    slug: product.slug,
    isOriginal: product.isOriginal,
    taxCategory: product.taxCategory,
    priceUsd: product.priceUsd,
    compareAtUsd: product.compareAtUsd,
    active: product.active,
    images,
    available: inventory ? inventory.onHand - inventory.reserved : 0,
    illustration: illustrationForSlug(category?.slug ?? ''),
  })
}

export function publicProductBySlug(state: StoreState, slug: string): PublicProduct | null {
  const product = state.products.find((row) => row.slug === slug && row.active)
  if (!product) return null
  return toPublicProduct(state, product)
}

function matchesQuery(state: StoreState, product: StoreState['products'][number], query: string): boolean {
  const text = query.trim()
  if (!text) return true
  const needle = normalizeCode(text)
  if (needle && normalizeCode(product.storeCode).includes(needle)) return true
  if (product.name.toLowerCase().includes(text.toLowerCase())) return true
  if (!needle) return false
  return state.privateRefs.some(
    (ref) => ref.productId === product.id && normalizeCode(ref.codeNormalized).includes(needle),
  )
}

function visibleForType(state: StoreState, product: StoreState['products'][number], vehicleType: VehicleSelection['vehicleType']): boolean {
  if (!vehicleType) return true
  return state.categoryVehicleTypes.some(
    (row) => row.categoryId === product.categoryId && row.vehicleType === vehicleType,
  )
}

export function listStorefrontProducts(
  state: StoreState,
  filters: { categoryId: number | null; vehicle: VehicleSelection; query: string },
): PublicProduct[] {
  return state.products
    .filter((product) => product.active)
    .filter((product) => matchesQuery(state, product, filters.query))
    .filter((product) => filters.categoryId == null || categoryMatches(state, product.categoryId, filters.categoryId))
    .filter((product) => visibleForType(state, product, filters.vehicle.vehicleType))
    .filter((product) => {
      if (!filters.vehicle.modelId || !filters.vehicle.year) return true
      return compatibilityStatus(state, product, filters.vehicle) !== 'no'
    })
    .map((product) => toPublicProduct(state, product))
}
