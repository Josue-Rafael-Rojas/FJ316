import counterPhoto from '../assets/hero/mostrador-01.webp'
import aislePhoto from '../assets/hero/mostrador-02.jpg'

/** Editable copy for the home page. Texts marked DEMO wait for the business to confirm them. */

export const STORE_TITLE = 'Repuestos y Accesorios FJ 316 C.A.'
export const STORE_SHORT = 'FJ 316'
export const PAGE_TITLE_SUFFIX = 'FJ 316 · Repuestos y accesorios'

export const WHATSAPP_GREETING = 'Hola, FJ 316. Busco un repuesto para mi carro.'

export const HERO_AUTOPLAY_MS = 6000

export type SlideAction = { kind: 'link'; label: string; to: string } | { kind: 'whatsapp'; label: string }

export interface HeroSlide {
  id: string
  kicker: string
  title: string
  text: string
  action: SlideAction
  secondary: SlideAction | null
  /** null renders the brand panel instead of a photo. */
  image: string | null
  imageAlt: string
  /** CSS object-position. Crops out what should not show (e.g. third-party signage). */
  imagePosition: string
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'repuestos',
    kicker: STORE_TITLE,
    title: 'Repuestos para tu carro, de la marca que sea.',
    text: 'Frenos, filtros, motor, suspensión y accesorios con existencia en tienda. El precio está en dólares.',
    action: { kind: 'link', label: 'Ver catálogo', to: '/#catalogo' },
    secondary: { kind: 'whatsapp', label: 'WhatsApp' },
    image: counterPhoto,
    imageAlt: 'Asesor de FJ 316 en el mostrador, con estantes de repuestos al fondo.',
    imagePosition: 'center 35%',
  },
  {
    id: 'vehiculo',
    kicker: 'Busca por vehículo',
    title: 'Dinos tu carro y te mostramos lo que le sirve.',
    text: 'Marca, modelo, año y versión. Ocultamos lo que no le queda.',
    action: { kind: 'link', label: 'Elegir mi vehículo', to: '/#vehiculo' },
    secondary: null,
    image: aislePhoto,
    imageAlt: 'Asesor en el mostrador frente a los pasillos de repuestos.',
    imagePosition: 'center 72%',
  },
  {
    id: 'pagos',
    kicker: 'Pagos en Venezuela',
    title: 'Paga como te quede mejor.',
    text: 'Pago móvil, transferencia, Zelle, USDT o efectivo en dólares. Los bolívares van a tasa BCV.',
    action: { kind: 'link', label: 'Cómo comprar', to: '/#como-comprar' },
    secondary: { kind: 'whatsapp', label: 'Escríbenos' },
    image: null,
    imageAlt: '',
    imagePosition: 'center',
  },
]

export const ABOUT = {
  kicker: 'Quiénes somos',
  title: 'Somos FJ 316.',
  text: `${STORE_TITLE} es una empresa venezolana que vende repuestos y accesorios para carros de todas las marcas.`,
  pillars: [
    { title: 'Multimarca', text: 'Chevrolet, Toyota, Ford, Hyundai, Mitsubishi, Kia, Renault, Fiat, Nissan y Mazda.' },
    { title: 'Existencia real', text: 'Lo que ves en el catálogo está en la tienda. Si queda poco, te lo decimos.' },
    { title: 'Te asesoramos', text: 'Si no sabes qué pieza lleva tu carro, escríbenos por WhatsApp con el modelo y el año.' },
  ],
}

export const HOW_TO_BUY = {
  kicker: 'Cómo comprar',
  title: 'Tres pasos y la pieza es tuya.',
  steps: [
    { title: 'Elige la pieza', text: 'Busca por nombre o código, o filtra por tu vehículo.' },
    { title: 'Confirma el pedido', text: 'Deja tu nombre, documento y teléfono. Te apartamos la pieza por 24 horas.' },
    { title: 'Reporta el pago', text: 'Paga por el método que elegiste y reporta la referencia desde tu pedido.' },
  ],
}

export const CLOSING_CTA = {
  title: '¿No encuentras la pieza?',
  text: 'Escríbenos con la marca, el modelo y el año de tu carro. Te decimos si la tenemos.',
  label: 'Escribir por WhatsApp',
}

export const FOOTER_HELP = [
  { label: 'Cómo comprar', to: '/#como-comprar' },
  { label: 'Mi vehículo', to: '/#vehiculo' },
  { label: 'Catálogo', to: '/#catalogo' },
  { label: 'Quiénes somos', to: '/#nosotros' },
]

export const DEMO_NOTICE = 'RIF, dirección, teléfono, tasa BCV, IVA e IGTF son datos de demostración. Los pedidos viven en la memoria del navegador.'
