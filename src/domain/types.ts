/** Decimal string with a dot and scale digits, e.g. "18.50". Never a JS float. */
export type Money = string

export type VehicleTypeCode = 'CAR' | 'MOTORCYCLE' | 'TRUCK'

export type TaxCategory = 'GENERAL' | 'EXEMPT'

export type PaymentMethod = 'PAGO_MOVIL' | 'TRANSFER_VES' | 'ZELLE' | 'USDT' | 'CASH_USD'

export type PayCurrency = 'VES' | 'USD' | 'USDT'

/** The only order status this storefront is allowed to create. */
export type OrderStatus = 'PENDING_PAYMENT'

/** The only payment-report status this storefront is allowed to create. */
export type PaymentReportStatus = 'PENDING'

export type DocType = 'V' | 'E' | 'J' | 'P' | 'G'

export type Transmission = 'MANUAL' | 'AUTOMATIC' | 'CVT' | 'SEMI'

export type Illustration =
  | 'pads'
  | 'rotor'
  | 'filter-oil'
  | 'filter-air'
  | 'filter-fuel'
  | 'oil'
  | 'shock'
  | 'plugs'
  | 'joint'
  | 'pump'
  | 'gasket'
  | 'sensor'
  | 'belt'
  | 'mat'
  | 'wiper'
  | 'bulb'
  | 'charger'

export interface DemoFiscal {
  /** DEMO: screen rates, not a formal tax assessment. */
  demo: true
  note: string
  ivaGeneralPercent: string
  igtfPercent: string
  igtfMethods: PaymentMethod[]
}

export interface DemoBranding {
  /** DEMO: invented legal name, RIF, address, and WhatsApp. */
  demo: true
  commercialName: string
  legalName: string
  rif: string
  city: string
  address: string
  hours: string
  whatsappPhone: string
  mark: string
}

export interface VehicleSelection {
  vehicleType: VehicleTypeCode | ''
  makeId: number | null
  modelId: number | null
  year: number | null
  variantId: number | null
}

export interface YearRange {
  0: number
  1: number
}

export interface StoreState {
  schemaVersion: 1
  publishedImageStatus: 'APPROVED'
  demoFiscal: DemoFiscal
  demoBranding: DemoBranding
  tenantId: string
  vehicleTypes: { code: VehicleTypeCode; name: string }[]
  vehicleMakes: { id: number; name: string }[]
  vehicleModels: { id: number; makeId: number; vehicleType: VehicleTypeCode; name: string }[]
  vehicleVariants: {
    id: number
    modelId: number
    years: [number, number]
    engineCode: string
    displacementCc: number
    transmission: Transmission
    bodyOrTrim: string | null
  }[]
  categories: { id: number; parentId: number | null; name: string; slug: string }[]
  categoryVehicleTypes: { categoryId: number; vehicleType: VehicleTypeCode }[]
  parts: { id: string; internationalCode: string; genericName: string }[]
  partCompatibility: {
    id: number
    partId: string
    modelId: number
    variantId: number | null
    years: [number, number]
  }[]
  exchangeRates: {
    id: string
    source: 'BCV'
    /** DEMO: not the official rate published by the BCV. */
    demo: true
    effectiveDate: string
    usdToVes: string
  }[]
  paymentAccounts: {
    id: string
    method: PaymentMethod
    bankCode: string | null
    accountData: { phone?: string; holder?: string; account?: string; email?: string }
    active: boolean
  }[]
  orderCounter: number
  products: {
    id: string
    partId: string | null
    categoryId: number
    storeCode: string
    name: string
    slug: string
    isOriginal: boolean
    taxCategory: TaxCategory
    priceUsd: string
    compareAtUsd: string | null
    /** Internal. Never copy onto a public product. */
    costUsd: string
    active: boolean
  }[]
  privateRefs: { productId: string; codeNormalized: string; codeRaw: string }[]
  productCompatibility: {
    id: number
    productId: string
    modelId: number
    variantId: number | null
    years: [number, number]
  }[]
  productImages: {
    id: string
    productId: string
    /** Internal object key. Never copy onto a public product. */
    storageKey: string
    sortOrder: number
    reviewStatus: 'APPROVED' | 'PENDING'
  }[]
  inventory: { productId: string; onHand: number; reserved: number }[]
  customers: { id: string; phoneE164: string; name: string; docType: DocType; docNumber: string }[]
  customerVehicles: { id: string; customerId: string; modelId: number; variantId: number | null; year: number }[]
  orders: {
    id: string
    code: string
    customerId: string
    status: OrderStatus
    paymentMethod: PaymentMethod
    customerVehicleId: string | null
    customerNameSnapshot: string
    customerDocSnapshot: string
    subtotalUsd: string
    taxAmountUsd: string
    igtfRate: string
    igtfAmountUsd: string
    totalUsd: string
    exchangeRateValue: string
    totalVes: string
    reservationExpiresAt: string
    createdAt: string
  }[]
  orderItems: {
    id: string
    orderId: string
    productId: string
    storeCodeSnapshot: string
    nameSnapshot: string
    quantity: 1
    unitPriceUsd: string
    taxRate: string
    lineTotalUsd: string
  }[]
  paymentReports: {
    id: string
    orderId: string
    method: PaymentMethod
    bankCode: string | null
    referenceRaw: string
    referenceNormalized: string
    paidAt: string
    amount: string
    currency: PayCurrency
    status: PaymentReportStatus
  }[]
  idempotencyKeys: { idemKey: string; requestHash: string; resourceId: string }[]
  ui: {
    vehicle: VehicleSelection
    categoryId: number | null
    query: string
  }
}

/** What the public store is allowed to render. */
export interface PublicProduct {
  id: string
  tenantId: string
  categoryId: number
  categoryName: string
  storeCode: string
  name: string
  slug: string
  isOriginal: boolean
  taxCategory: TaxCategory
  priceUsd: string
  compareAtUsd: string | null
  active: boolean
  images: { id: string; sortOrder: number }[]
  available: number
  illustration: Illustration
}

export interface PublicQuote {
  subtotalUsd: string
  taxAmountUsd: string
  igtfRate: string
  igtfAmountUsd: string
  totalUsd: string
  exchangeRateValue: string
  totalVes: string
  taxRate: string
}
