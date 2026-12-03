import type { Illustration, StoreState, Transmission } from './types.ts'

/**
 * Local seed for the Repuestos y Accesorios FJ 316 C.A. storefront (carros multimarca).
 *
 * DEMO fields (not a registry, not an official BCV quote, not a tax bill):
 * - demoBranding.rif, city, address, hours, whatsappPhone
 * - demoFiscal.ivaGeneralPercent, igtfPercent, igtfMethods
 * - exchangeRates[].usdToVes
 * - paymentAccounts[].accountData
 *
 * Internal fields the public store must never render:
 * products.partId, products.costUsd, privateRefs.codeRaw, parts.internationalCode,
 * productImages.storageKey.
 */
export const TENANT_ID = 't-fj316'

export const ACCESSORIES_SLUG = 'accesorios'

const emptyVehicle = {
  vehicleType: 'CAR' as const,
  makeId: null,
  modelId: null,
  year: null,
  variantId: null,
}

const HOLDER = 'Repuestos y Accesorios FJ 316 C.A.'

export function createSeed(): StoreState {
  const categories = [
    { id: 1, parentId: null, name: 'Frenos', slug: 'frenos' },
    { id: 2, parentId: 1, name: 'Pastillas', slug: 'pastillas' },
    { id: 3, parentId: 1, name: 'Discos', slug: 'discos' },
    { id: 4, parentId: null, name: 'Filtros', slug: 'filtros' },
    { id: 5, parentId: 4, name: 'Aceite', slug: 'filtro-aceite' },
    { id: 6, parentId: 4, name: 'Aire', slug: 'filtro-aire' },
    { id: 7, parentId: 4, name: 'Gasolina', slug: 'filtro-gasolina' },
    { id: 8, parentId: null, name: 'Motor', slug: 'motor' },
    { id: 9, parentId: 8, name: 'Encendido', slug: 'encendido' },
    { id: 10, parentId: 8, name: 'Lubricantes', slug: 'lubricantes' },
    { id: 11, parentId: 8, name: 'Enfriamiento', slug: 'enfriamiento' },
    { id: 14, parentId: 8, name: 'Empaques', slug: 'empaques' },
    { id: 15, parentId: 8, name: 'Sensores', slug: 'sensores' },
    { id: 16, parentId: 8, name: 'Correas', slug: 'correas' },
    { id: 12, parentId: null, name: 'Suspensión', slug: 'suspension' },
    { id: 13, parentId: null, name: 'Dirección', slug: 'direccion' },
    { id: 20, parentId: null, name: 'Accesorios', slug: ACCESSORIES_SLUG },
    { id: 21, parentId: 20, name: 'Interior', slug: 'interior' },
    { id: 22, parentId: 20, name: 'Exterior', slug: 'exterior' },
    { id: 23, parentId: 20, name: 'Iluminación', slug: 'iluminacion' },
    { id: 24, parentId: 20, name: 'Electrónica', slug: 'electronica' },
  ]

  return {
    schemaVersion: 1,
    publishedImageStatus: 'APPROVED',
    demoFiscal: {
      demo: true,
      note: 'IVA e IGTF de esta pantalla son cifras de demostración, no una factura.',
      ivaGeneralPercent: '16.00',
      igtfPercent: '3.00',
      igtfMethods: ['ZELLE', 'USDT', 'CASH_USD'],
    },
    demoBranding: {
      demo: true,
      commercialName: 'FJ 316',
      legalName: HOLDER,
      rif: 'J-00000000-0',
      city: 'Venezuela',
      address: 'Dirección por confirmar',
      hours: 'Lunes a sábado, 8:00 a. m. a 5:00 p. m.',
      whatsappPhone: '+584140000316',
      mark: 'FJ',
    },
    tenantId: TENANT_ID,
    vehicleTypes: [{ code: 'CAR', name: 'Carros' }],
    vehicleMakes: [
      { id: 1, name: 'Chevrolet' },
      { id: 2, name: 'Toyota' },
      { id: 3, name: 'Ford' },
      { id: 4, name: 'Hyundai' },
      { id: 5, name: 'Mitsubishi' },
      { id: 6, name: 'Kia' },
      { id: 7, name: 'Renault' },
      { id: 8, name: 'Fiat' },
      { id: 9, name: 'Nissan' },
      { id: 10, name: 'Mazda' },
    ],
    vehicleModels: [
      model(1, 1, 'Spark'),
      model(2, 1, 'Aveo'),
      model(3, 1, 'Optra'),
      model(4, 1, 'Cruze'),
      model(5, 2, 'Corolla'),
      model(6, 2, 'Hilux'),
      model(7, 2, 'Yaris'),
      model(8, 3, 'Fiesta'),
      model(9, 3, 'Explorer'),
      model(10, 3, 'EcoSport'),
      model(11, 4, 'Accent'),
      model(12, 4, 'Tucson'),
      model(13, 5, 'Lancer'),
      model(14, 5, 'Montero Sport'),
      model(15, 6, 'Rio'),
      model(16, 6, 'Sportage'),
      model(17, 7, 'Logan'),
      model(18, 7, 'Sandero'),
      model(19, 8, 'Palio'),
      model(20, 8, 'Siena'),
      model(21, 9, 'Sentra'),
      model(22, 9, 'Frontier'),
      model(23, 10, 'Mazda 3'),
      model(24, 10, 'BT-50'),
    ],
    vehicleVariants: [
      variant(1, 1, [2011, 2015], 'B10D1', 995, 'MANUAL', 'hatch'),
      variant(2, 2, [2006, 2017], 'F16D3', 1598, 'MANUAL', 'sedán'),
      variant(3, 2, [2006, 2017], 'F16D3', 1598, 'AUTOMATIC', 'sedán'),
      variant(4, 3, [2004, 2013], 'F18D3', 1796, 'MANUAL', 'sedán'),
      variant(5, 4, [2010, 2016], 'F18D4', 1796, 'AUTOMATIC', 'sedán'),
      variant(6, 5, [2009, 2014], '1ZR-FE', 1598, 'MANUAL', 'sedán'),
      variant(7, 5, [2009, 2014], '2ZR-FE', 1798, 'AUTOMATIC', 'sedán'),
      variant(8, 6, [2006, 2015], '2TR-FE', 2694, 'MANUAL', 'doble cabina'),
      variant(9, 6, [2006, 2015], '1GR-FE', 3956, 'AUTOMATIC', 'doble cabina'),
      variant(10, 7, [2006, 2013], '2NZ-FE', 1299, 'MANUAL', 'sedán'),
      variant(11, 8, [2004, 2011], 'Rocam', 1598, 'MANUAL', 'hatch'),
      variant(12, 8, [2011, 2016], 'Sigma', 1596, 'MANUAL', 'sedán'),
      variant(13, 9, [2011, 2016], 'Cyclone', 3496, 'AUTOMATIC', 'suv'),
      variant(14, 10, [2004, 2012], 'Duratec', 1999, 'MANUAL', 'suv'),
      variant(15, 11, [2006, 2012], 'G4EE', 1399, 'MANUAL', 'sedán'),
      variant(16, 12, [2006, 2013], 'G4GC', 1975, 'AUTOMATIC', 'suv'),
      variant(17, 13, [2008, 2015], '4B11', 1998, 'MANUAL', 'sedán'),
      variant(18, 14, [2009, 2014], '6G74', 3497, 'AUTOMATIC', 'suv'),
      variant(19, 15, [2006, 2011], 'G4EE', 1399, 'MANUAL', 'sedán'),
      variant(20, 16, [2008, 2014], 'G4GC', 1975, 'AUTOMATIC', 'suv'),
      variant(21, 17, [2005, 2014], 'K7M', 1598, 'MANUAL', 'sedán'),
      variant(22, 18, [2009, 2015], 'K7M', 1598, 'MANUAL', 'hatch'),
      variant(23, 19, [2004, 2012], 'Fire', 1368, 'MANUAL', 'hatch'),
      variant(24, 20, [2004, 2012], 'Fire', 1368, 'MANUAL', 'sedán'),
      variant(25, 21, [2007, 2012], 'MR20DE', 1997, 'AUTOMATIC', 'sedán'),
      variant(26, 22, [2008, 2015], 'QR25DE', 2488, 'MANUAL', 'doble cabina'),
      variant(27, 23, [2006, 2013], 'LF', 1999, 'AUTOMATIC', 'sedán'),
      variant(28, 24, [2008, 2015], 'WL', 2499, 'MANUAL', 'doble cabina'),
    ],
    categories,
    categoryVehicleTypes: categories.map((category) => ({ categoryId: category.id, vehicleType: 'CAR' as const })),
    parts: [
      { id: 'part-pads-aveo', internationalCode: 'INT-DEMO-PADS', genericName: 'Pastilla de freno' },
      { id: 'part-filter-cruze', internationalCode: 'INT-DEMO-FILTER', genericName: 'Filtro de aceite' },
      { id: 'part-plugs-cruze', internationalCode: 'INT-DEMO-PLUGS', genericName: 'Bujía' },
    ],
    partCompatibility: [
      { id: 1, partId: 'part-pads-aveo', modelId: 2, variantId: null, years: [2006, 2017] },
      { id: 2, partId: 'part-filter-cruze', modelId: 4, variantId: null, years: [2010, 2016] },
      { id: 3, partId: 'part-plugs-cruze', modelId: 4, variantId: null, years: [2010, 2016] },
    ],
    exchangeRates: [
      { id: 'fx-bcv-demo', source: 'BCV', demo: true, effectiveDate: '2026-12-02', usdToVes: '248.5000' },
    ],
    paymentAccounts: [
      account('pa-pm', 'PAGO_MOVIL', '0102', { phone: '0414-0000316', holder: HOLDER }),
      account('pa-tr', 'TRANSFER_VES', '0134', { account: '01340000000000000316', holder: HOLDER }),
      account('pa-zelle', 'ZELLE', null, { email: 'pagos@fj316.demo', holder: HOLDER }),
      account('pa-usdt', 'USDT', null, { account: 'TRC20 · TDemoFJ316xxxxxxxxxxxxxxxx', holder: HOLDER }),
      account('pa-cash', 'CASH_USD', null, { holder: 'Caja de la tienda' }),
    ],
    orderCounter: 0,
    products: [
      product('p-pads', 'part-pads-aveo', 2, 'PAS-AVE', 'Pastillas de freno delanteras Aveo', 'pastillas-aveo', true, '28.00', '36.00', '14.20'),
      product('p-pads-cor', null, 2, 'PAS-COR', 'Pastillas de freno delanteras Corolla', 'pastillas-corolla', false, '32.00', null, '15.80'),
      product('p-rotor', null, 3, 'DIS-HLX', 'Disco de freno delantero Hilux', 'disco-hilux', false, '89.00', null, '51.00'),
      product('p-filter', 'part-filter-cruze', 5, 'FIL-CRZ', 'Filtro de aceite Cruze', 'filtro-aceite-cruze', true, '9.50', '12.00', '4.10'),
      product('p-filter-toy', null, 5, 'FIL-TOY', 'Filtro de aceite Corolla y Yaris', 'filtro-aceite-toyota', false, '8.75', null, '3.90'),
      product('p-air', null, 6, 'AIR-SPK', 'Filtro de aire Spark', 'filtro-aire-spark', false, '11.00', null, '5.40'),
      product('p-air-fie', null, 6, 'AIR-FIE', 'Filtro de aire Fiesta Sigma', 'filtro-aire-fiesta', false, '13.50', null, '6.20'),
      product('p-fuel', null, 7, 'GAS-LOG', 'Filtro de gasolina Logan y Sandero', 'filtro-gasolina-logan', false, '7.25', null, '2.80'),
      product('p-oil', null, 10, 'ACE-5W30', 'Aceite de motor 5W-30 sintético, 4 litros', 'aceite-5w30', false, '32.00', null, '21.50'),
      product('p-oil-mineral', null, 10, 'ACE-20W50', 'Aceite de motor 20W-50 mineral, 4 litros', 'aceite-20w50', false, '24.00', '28.00', '15.00'),
      product('p-shock', null, 12, 'AMO-TUC', 'Amortiguador delantero Tucson', 'amortiguador-tucson', false, '64.00', '79.00', '33.00'),
      product('p-plugs', 'part-plugs-cruze', 9, 'BUJ-CRZ', 'Juego de bujías Cruze', 'bujias-cruze', true, '18.50', null, '8.75'),
      product('p-terminal', null, 13, 'TER-AVE', 'Terminal de dirección Aveo', 'terminal-aveo', false, '12.75', null, '6.10'),
      product('p-pump', null, 11, 'BOM-OPT', 'Bomba de agua Optra', 'bomba-agua-optra', true, '41.00', null, '19.40'),
      product('p-gasket', null, 14, 'EMP-OPT', 'Empaque de tapa de válvulas Optra', 'empaque-optra', false, '6.40', null, '1.90', 'EXEMPT'),
      product('p-sensor', null, 15, 'SEN-AVE', 'Sensor de oxígeno Aveo automático', 'sensor-oxigeno-aveo', true, '46.00', '55.00', '24.00'),
      product('p-belt', null, 16, 'COR-HLX', 'Correa de accesorios Hilux 2.7', 'correa-hilux', false, '19.00', null, '8.40'),
      product('p-mats', null, 21, 'ALF-UNI', 'Alfombras de goma universales, 4 piezas', 'alfombras-universales', false, '22.00', '27.00', '9.80'),
      product('p-cover', null, 21, 'FOR-VOL', 'Forro de volante en cuero sintético', 'forro-volante', false, '12.00', null, '4.50'),
      product('p-wipers', null, 22, 'PLU-2218', 'Plumillas 22" y 18", juego', 'plumillas-22-18', false, '14.00', null, '5.90'),
      product('p-bulbs', null, 23, 'BOM-H4', 'Bombillos halógenos H4 12V, par', 'bombillos-h4', false, '9.00', null, '3.20'),
      product('p-charger', null, 24, 'CAR-USB', 'Cargador USB doble de 12V', 'cargador-usb', false, '8.50', null, '2.70'),
    ],
    privateRefs: [
      ref('p-pads', '96405129', '9640-5129'),
      ref('p-pads-cor', '0446502220', '04465-02220'),
      ref('p-rotor', '435120K080', '43512-0K080'),
      ref('p-filter', '25181616', '2518-1616'),
      ref('p-filter-toy', '9091510003', '90915-10003'),
      ref('p-air', '42390457', '4239-0457'),
      ref('p-air-fie', '8V219601AA', '8V21-9601-AA'),
      ref('p-fuel', '7700845961', '77008-45961'),
      ref('p-oil', '5W304L', '5W30-4L'),
      ref('p-oil-mineral', '20W504L', '20W50-4L'),
      ref('p-shock', '546512E200', '54651-2E200'),
      ref('p-plugs', '55565219', '5556-5219'),
      ref('p-terminal', '96407600', '9640-7600'),
      ref('p-pump', '92067732', '9206-7732'),
      ref('p-gasket', '96414598', '9641-4598'),
      ref('p-sensor', '96394000', '9639-4000'),
      ref('p-belt', '9091602540', '90916-02540'),
    ],
    productCompatibility: [
      fit(1, 'p-pads', 3, null, [2004, 2013]),
      fit(2, 'p-pads-cor', 5, null, [2009, 2014]),
      fit(3, 'p-rotor', 6, null, [2006, 2015]),
      fit(4, 'p-filter-toy', 5, null, [2009, 2014]),
      fit(5, 'p-filter-toy', 7, null, [2006, 2013]),
      fit(6, 'p-air', 1, null, [2011, 2015]),
      fit(7, 'p-air-fie', 8, 12, [2011, 2016]),
      fit(8, 'p-fuel', 17, null, [2005, 2014]),
      fit(9, 'p-fuel', 18, null, [2009, 2015]),
      ...[4, 5, 7, 12, 13, 21, 23].map((modelId, index) => fit(20 + index, 'p-oil', modelId, null, [2006, 2017])),
      ...[1, 2, 3, 6, 8, 11, 15, 17, 18, 19, 20].map((modelId, index) => fit(40 + index, 'p-oil-mineral', modelId, null, [2004, 2017])),
      fit(10, 'p-shock', 12, null, [2006, 2013]),
      fit(11, 'p-terminal', 2, null, [2006, 2017]),
      fit(12, 'p-pump', 3, null, [2004, 2013]),
      fit(13, 'p-gasket', 3, null, [2004, 2013]),
      fit(14, 'p-sensor', 2, 3, [2006, 2017]),
      fit(15, 'p-belt', 6, 8, [2006, 2015]),
    ],
    productImages: [
      image('img-pads-1', 'p-pads', 0, 'APPROVED'),
      image('img-pads-2', 'p-pads', 1, 'APPROVED'),
      image('img-pads-pending', 'p-pads', 2, 'PENDING'),
      ...[
        'p-pads-cor', 'p-rotor', 'p-filter', 'p-filter-toy', 'p-air', 'p-air-fie', 'p-fuel', 'p-oil',
        'p-oil-mineral', 'p-shock', 'p-plugs', 'p-terminal', 'p-pump', 'p-gasket', 'p-sensor', 'p-belt',
        'p-mats', 'p-cover', 'p-wipers', 'p-bulbs', 'p-charger',
      ].map((productId) => image(`img-${productId}`, productId, 0, 'APPROVED')),
    ],
    inventory: [
      inv('p-pads', 8),
      inv('p-pads-cor', 6),
      inv('p-rotor', 3),
      inv('p-filter', 14),
      inv('p-filter-toy', 12),
      inv('p-air', 6),
      inv('p-air-fie', 4),
      inv('p-fuel', 9),
      inv('p-oil', 20),
      inv('p-oil-mineral', 18),
      inv('p-shock', 4),
      inv('p-plugs', 10),
      inv('p-terminal', 1),
      inv('p-pump', 5),
      inv('p-gasket', 11),
      inv('p-sensor', 2),
      inv('p-belt', 7),
      inv('p-mats', 9),
      inv('p-cover', 0),
      inv('p-wipers', 15),
      inv('p-bulbs', 22),
      inv('p-charger', 13),
    ],
    customers: [],
    customerVehicles: [],
    orders: [],
    orderItems: [],
    paymentReports: [],
    idempotencyKeys: [],
    ui: { vehicle: emptyVehicle, categoryId: null, query: '' },
  }
}

const ART_BY_SLUG: Record<string, Illustration> = {
  pastillas: 'pads',
  discos: 'rotor',
  'filtro-aceite': 'filter-oil',
  'filtro-aire': 'filter-air',
  'filtro-gasolina': 'filter-fuel',
  lubricantes: 'oil',
  suspension: 'shock',
  encendido: 'plugs',
  direccion: 'joint',
  enfriamiento: 'pump',
  empaques: 'gasket',
  sensores: 'sensor',
  correas: 'belt',
  interior: 'mat',
  exterior: 'wiper',
  iluminacion: 'bulb',
  electronica: 'charger',
}

const ART_BY_PARENT_SLUG: Record<string, Illustration> = {
  frenos: 'rotor',
  filtros: 'filter-oil',
  motor: 'pump',
  [ACCESSORIES_SLUG]: 'mat',
}

export function illustrationForSlug(slug: string): Illustration {
  return ART_BY_SLUG[slug] ?? ART_BY_PARENT_SLUG[slug] ?? 'joint'
}

function model(id: number, makeId: number, name: string): StoreState['vehicleModels'][number] {
  return { id, makeId, vehicleType: 'CAR', name }
}

function variant(
  id: number,
  modelId: number,
  years: [number, number],
  engineCode: string,
  displacementCc: number,
  transmission: Transmission,
  bodyOrTrim: string,
): StoreState['vehicleVariants'][number] {
  return { id, modelId, years, engineCode, displacementCc, transmission, bodyOrTrim }
}

function account(
  id: string,
  method: StoreState['paymentAccounts'][number]['method'],
  bankCode: string | null,
  accountData: StoreState['paymentAccounts'][number]['accountData'],
): StoreState['paymentAccounts'][number] {
  return { id, method, bankCode, accountData, active: true }
}

function product(
  id: string,
  partId: string | null,
  categoryId: number,
  storeCode: string,
  name: string,
  slug: string,
  isOriginal: boolean,
  priceUsd: string,
  compareAtUsd: string | null,
  costUsd: string,
  taxCategory: 'GENERAL' | 'EXEMPT' = 'GENERAL',
): StoreState['products'][number] {
  return { id, partId, categoryId, storeCode, name, slug, isOriginal, taxCategory, priceUsd, compareAtUsd, costUsd, active: true }
}

function ref(productId: string, codeNormalized: string, codeRaw: string) {
  return { productId, codeNormalized, codeRaw }
}

function fit(id: number, productId: string, modelId: number, variantId: number | null, years: [number, number]) {
  return { id, productId, modelId, variantId, years }
}

function image(id: string, productId: string, sortOrder: number, reviewStatus: 'APPROVED' | 'PENDING') {
  return { id, productId, storageKey: `${TENANT_ID}/products/${productId}/${sortOrder}`, sortOrder, reviewStatus }
}

function inv(productId: string, onHand: number) {
  return { productId, onHand, reserved: 0 }
}
