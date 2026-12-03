import { toUnits } from './money.ts'
import { ACCESSORIES_SLUG } from './seed.ts'
import { TRANSMISSION } from './labels.ts'
import type { StoreState, VehicleSelection, VehicleTypeCode } from './types.ts'

export function makesForType(state: StoreState, vehicleType: VehicleTypeCode) {
  const ids = new Set(
    state.vehicleModels.filter((model) => model.vehicleType === vehicleType).map((model) => model.makeId),
  )
  return state.vehicleMakes.filter((make) => ids.has(make.id))
}

export function modelsFor(state: StoreState, makeId: number, vehicleType: VehicleTypeCode) {
  return state.vehicleModels
    .filter((model) => model.makeId === makeId && model.vehicleType === vehicleType)
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name, 'es'))
}

export function yearsForModel(state: StoreState, modelId: number): number[] {
  const variants = state.vehicleVariants.filter((variant) => variant.modelId === modelId)
  if (!variants.length) return []
  const min = Math.min(...variants.map((variant) => variant.years[0]))
  const max = Math.max(...variants.map((variant) => variant.years[1]))
  const years: number[] = []
  for (let year = max; year >= min; year -= 1) years.push(year)
  return years
}

export function variantsFor(state: StoreState, modelId: number, year: number) {
  return state.vehicleVariants.filter(
    (variant) => variant.modelId === modelId && year >= variant.years[0] && year <= variant.years[1],
  )
}

export function variantLabel(variant: StoreState['vehicleVariants'][number]): string {
  const size = variant.displacementCc >= 1000
    ? `${(Math.round(variant.displacementCc / 100) / 10).toFixed(1)} L`
    : `${variant.displacementCc} cc`
  const transmission = TRANSMISSION[variant.transmission]
  return [size, variant.engineCode, transmission, variant.bodyOrTrim].filter(Boolean).join(' · ')
}

export function vehicleSummary(state: StoreState, vehicle: VehicleSelection | null): string {
  if (!vehicle?.modelId) return ''
  const model = state.vehicleModels.find((row) => row.id === vehicle.modelId)
  const make = state.vehicleMakes.find((row) => row.id === model?.makeId)
  const variant = state.vehicleVariants.find((row) => row.id === vehicle.variantId)
  return [make?.name, model?.name, vehicle.year, variant ? variantLabel(variant) : null].filter(Boolean).join(' · ')
}

export function parentCategories(state: StoreState) {
  return state.categories.filter((category) => category.parentId == null)
}

export function categoryMatches(state: StoreState, productCategoryId: number, selectedId: number): boolean {
  if (productCategoryId === selectedId) return true
  const category = state.categories.find((row) => row.id === productCategoryId)
  return category?.parentId === selectedId
}

export function latestRate(state: StoreState) {
  return state.exchangeRates
    .filter((row) => row.source === 'BCV')
    .slice()
    .sort((a, b) => (a.effectiveDate < b.effectiveDate ? 1 : -1))[0] ?? null
}

export function activeAccounts(state: StoreState) {
  return state.paymentAccounts.filter((row) => row.active)
}

export function isAccessoryCategory(state: StoreState, categoryId: number): boolean {
  const category = state.categories.find((row) => row.id === categoryId)
  if (!category) return false
  const root = category.parentId == null ? category : state.categories.find((row) => row.id === category.parentId)
  return root?.slug === ACCESSORIES_SLUG
}

export function countByParentCategory(state: StoreState): Map<number, number> {
  const counts = new Map<number, number>()
  for (const product of state.products) {
    if (!product.active) continue
    const category = state.categories.find((row) => row.id === product.categoryId)
    const parentId = category?.parentId ?? category?.id
    if (parentId != null) counts.set(parentId, (counts.get(parentId) ?? 0) + 1)
  }
  return counts
}

export type SortKey = 'relevance' | 'price-asc' | 'price-desc'

export const SORT_OPTIONS: [SortKey, string][] = [
  ['relevance', 'Más relevantes'],
  ['price-asc', 'Menor precio'],
  ['price-desc', 'Mayor precio'],
]

export function sortProducts<T extends { priceUsd: string; available: number }>(products: T[], sortKey: SortKey): T[] {
  const byStock = (a: T, b: T) => Number(b.available > 0) - Number(a.available > 0)
  if (sortKey === 'relevance') return products.slice().sort(byStock)
  const direction = sortKey === 'price-asc' ? 1 : -1
  return products.slice().sort((a, b) => byStock(a, b) || direction * (toUnits(a.priceUsd, 2) - toUnits(b.priceUsd, 2)))
}

export function vehicleShortLabel(state: StoreState, vehicle: VehicleSelection): string {
  if (!vehicle.modelId) return ''
  const model = state.vehicleModels.find((row) => row.id === vehicle.modelId)
  const make = state.vehicleMakes.find((row) => row.id === model?.makeId)
  return [make?.name, model?.name, vehicle.year].filter(Boolean).join(' ')
}
