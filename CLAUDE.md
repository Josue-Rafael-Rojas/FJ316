# Repuestos y Accesorios FJ 316 C.A. — Tienda web

Tienda pública tipo e-commerce para **Repuestos y Accesorios FJ 316 C.A.**, empresa venezolana que comercializa repuestos. Es una **tienda a medida** del ecosistema Refakto: diseño propio de FJ 316, mismo contrato de datos que el backend de Refakto.

Hoy **no hay backend**: todo corre con datos dummy (seed local). El código debe quedar listo para cambiar el seed por llamadas `fetch` al API de Refakto sin tocar la UI.

> Este archivo manda sobre `~/.claude/CLAUDE.md` (que es de Kotlin/Spring). Aquí no hay Kotlin: es un frontend React + TypeScript. Lo que sí se hereda: capas estrictas, nombres de parámetros según su tipo, sin números mágicos, funciones cortas, seguir el estilo existente.

---

## Estado actual del repo

- Rebrand a FJ 316 hecho (diciembre 2026). Home con header de 3 niveles, carrusel, quiénes somos, categorías, mi vehículo, catálogo con filtros y orden, cómo comprar, CTA a WhatsApp y footer de 4 columnas.
- Flujos conservados del prototipo: ficha `/p/:slug` → checkout de un ítem `/checkout/:slug` → pedido `/pedido/PED-000001` con reporte de pago.
- `strict: true` activo; `pnpm lint`, `pnpm build` y la suite de Playwright pasan.
- Pendiente: logo SVG, fotos reales de producto, datos reales de la empresa, más fotos del carrusel. No es repositorio git todavía.

### Mapa de archivos

| Archivo | Qué hace |
|---|---|
| `src/domain/seed.ts` | Datos dummy (marcas, modelos, productos, stock, cuentas) |
| `src/domain/siteContent.ts` | Textos de la home: slides, quiénes somos, cómo comprar, footer |
| `src/domain/publicView.ts` | DTO público y filtros del catálogo |
| `src/domain/catalog.ts` | Consultas de lectura (marcas, años, orden, conteos) |
| `src/domain/actions.ts` | Reglas de pedido y reporte de pago |
| `src/domain/useStore.ts` / `store.tsx` | Hook + contexto / proveedor del estado |
| `src/ui/SiteHeader.tsx`, `SiteFooter.tsx`, `HeroCarousel.tsx` | Layout |
| `src/ui/*Section.tsx`, `CategoryGrid.tsx`, `ClosingCta.tsx` | Secciones de la home |
| `src/ui/BrandLockup.tsx` | Lockup de texto «FJ 316»; se cambia por el SVG del logo cuando llegue |
| `src/ui/Icon.tsx` | Íconos SVG inline (no usar librerías de íconos) |
| `src/ui/PartFigure.tsx` | Ilustraciones SVG de piezas mientras no haya fotos |

## Stack y comandos

| | |
|---|---|
| Gestor | **pnpm** (no usar npm ni yarn) |
| Build | Vite 8 |
| UI | React 19 + TypeScript 6, componentes de función |
| Estilos | CSS plano con variables (`src/index.css`). Sin Tailwind, sin librerías de UI |
| Router | Propio, en `src/ui/router.tsx` (History API). No agregar react-router salvo que se pida |
| E2E | Playwright (`e2e/`) |

```powershell
pnpm dev        # servidor local
pnpm build      # tsc -b + vite build
pnpm lint       # eslint
pnpm exec playwright test   # e2e con Microsoft Edge instalado (PW_CHANNEL=chromium para el Chromium de Playwright)
```

No agregar dependencias sin preguntar. Carrusel, menú móvil, drawer de filtros, etc. se hacen a mano.

## Arquitectura (capas estrictas)

```
ui/  →  domain/useStore.ts (hook)  →  domain/publicView.ts · actions.ts  →  domain/seed.ts (hoy) | API Refakto (mañana)
```

- **`src/ui/`**: solo presentación. Lee datos con `useStore()` y las funciones de `publicView`. **Nunca** lee `state.products`, `state.inventory`, `state.privateRefs` directo.
- **`src/domain/publicView.ts`**: arma el DTO público (`PublicProduct`). Es el único lugar que filtra lo que la tienda puede mostrar.
- **`src/domain/actions.ts`**: reglas puras (`apply*` reciben estado + input y devuelven `{ state, result }`). Sin React, sin DOM.
- **`src/domain/seed.ts`**: datos dummy. Es lo que se reemplaza por el API.
- **`src/domain/types.ts`**: tipos del contrato. Nombres alineados con el ER de Refakto.
- Componentes nuevos de layout (header, carrusel, footer, secciones) van en `src/ui/` con un archivo por componente y **export con nombre** (`export function HeroCarousel`). Solo `App.tsx` usa export default.
- Contenido editable de la home (slides, textos de «quiénes somos», beneficios, enlaces del footer) va en un módulo de datos (`src/domain/siteContent.ts`), no hardcodeado dentro del JSX.
- Imports con extensión explícita (`./seed.ts`, `./Shell.tsx`), como ya hace el proyecto.
- Código en inglés; UI en español.

## Alcance del catálogo: carros multimarca (decidido)

FJ 316 vende repuestos y accesorios para **carros de varias marcas**. No vende motos ni camiones.

- El seed solo usa `vehicleType: 'CAR'`. Quitar del seed todo lo que sea de Chevrolet como única marca (la nota «Esta casa surte carros Chevrolet», el mensaje de WhatsApp «quiero un repuesto Chevrolet», el texto del hero).
- El selector «Mi vehículo» **no muestra el paso de tipo**: arranca en marca → modelo → año → versión, con `vehicleType` fijo en `CAR` por detrás (el contrato de Refakto lo sigue necesitando).
- Marcas del seed: las comunes en Venezuela (Chevrolet, Toyota, Ford, Hyundai, Mitsubishi, Kia, Renault, Fiat, Nissan, Mazda), cada una con 2–4 modelos populares (p. ej. Aveo, Spark, Corolla, Hilux, Fiesta, Explorer, Accent, Lancer, Rio, Logan, Palio, Sentra, Mazda 3) y rangos de años creíbles.
- Productos del seed: 16–24, mezclando repuestos (frenos, filtros, suspensión, encendido, enfriamiento, correas) y **accesorios** (alfombras, plumillas, bombillos, forros de volante, cargadores) que también son parte del nombre de la empresa. Los accesorios universales van sin fit; la UI los rotula «Accesorio universal» (categoría padre `accesorios`, ver `isAccessoryCategory`).
- Mantener los casos de prueba del README: un producto con 1 unidad para probar agotado y un código privado que se busca pero no se muestra.
- En los textos, «tu carro» y «tu vehículo»; nunca «tu Chevrolet».

## Contrato con Refakto (no negociable)

Fuente de verdad: `../Refakto/refakto/er-v2-diagrama.html`, `../Refakto/refakto/CLAUDE.md` y `../Refakto/refakto/docs/mapa-plataforma.md`. Si una pantalla necesita un dato que el modelo no nombra, se marca como **demostración** (`demo: true`), no se inventa.

- La tienda pública **nunca** recibe ni muestra: `partId`, `costUsd`, `codeRaw` / código privado, código internacional, `storageKey`. La búsqueda puede matchear el código privado por detrás; el resultado solo muestra código de tienda, nombre y precio.
- Montos siempre como **string decimal** (`"18.50"`). Nada de `number` de JS para dinero. Usar `domain/money.ts`.
- Precio en **USD**; bolívares con tasa BCV (demo). IVA e IGTF solo donde el flujo lo pide, marcados como demo.
- Pagos: pago móvil, transferencia VES, Zelle, USDT, efectivo USD.
- Comprador: documento V / E / J / P / G + teléfono E.164 + nombre.
- Pedido de **exactamente un ítem**. No hay carrito multi-ítem.
- Único estado de pedido: `PENDING_PAYMENT`. Único estado de reporte de pago: `PENDING`. No inventar PAID, ENVIADO, etc.
- `available = onHand - reserved`; 0 → agotado. Confirmar dos veces genera una sola orden (idempotencia).
- Compatibilidad: fit global ∪ fit de tienda, año inclusivo, `variantId` null = todas las versiones.
- WhatsApp: solo enlace `wa.me` con el teléfono de la tienda.

## Marca y paleta

Los colores salen del logo (pistón con «FJ» azul metálico, cuerpo de acero cepillado y «316» dorado). Muestreados del archivo `docs/marca/logo-referencia.webp`. **Toda** la UI usa estos tokens; no se escriben hex sueltos en componentes.

```css
:root {
  /* Azul FJ — letras «FJ» y anillos del pistón */
  --fj-navy-950: #0c1f3b;   /* header, footer, hero overlay */
  --fj-navy-800: #18416f;   /* superficies oscuras secundarias */
  --fj-blue-600: #26529a;   /* color primario: botones, enlaces */
  --fj-blue-400: #2194cc;   /* acento eléctrico: hover, foco, detalles */
  --fj-blue-200: #51b7e2;   /* brillo del azul, solo sobre fondo oscuro */

  /* Oro 316 */
  --fj-gold-700: #765c1c;   /* texto dorado sobre claro */
  --fj-gold-500: #b19024;   /* decorativo (líneas, íconos grandes) */
  --fj-gold-400: #ceb34b;   /* fondo del CTA principal */
  --fj-gold-200: #e8d372;   /* brillo, sobre fondo oscuro */

  /* Acero del pistón */
  --fj-steel-700: #707070;
  --fj-steel-400: #bac0c2;
  --fj-steel-300: #d0d6da;
  --fj-steel-100: #e4e7e9;
  --fj-mist: #7e9ba8;       /* final del degradado de fondo del logo */
  --fj-graphite: #090e17;   /* biela / tinta */

  /* Semánticos: los componentes usan ESTOS */
  --bg: #f5f7f9;
  --surface: #ffffff;
  --surface-alt: var(--fj-steel-100);
  --ink: var(--fj-graphite);
  --muted: #5b6670;
  --line: var(--fj-steel-300);
  --primary: var(--fj-blue-600);
  --on-primary: #ffffff;
  --accent: var(--fj-blue-400);
  --cta-bg: var(--fj-gold-400);
  --cta-ink: var(--fj-navy-950);
  --chrome-dark: var(--fj-navy-950);
  --on-chrome: var(--fj-steel-100);
  --focus: var(--fj-blue-400);
  --ok: #1e6b45;
  --danger: #a12c2c;
  --metal: linear-gradient(180deg, #e4e7e9 0%, #bac0c2 48%, #d0d6da 52%, #9b9b9b 100%);
}
```

Reglas de contraste (WCAG AA, verificadas):

| Combinación | Ratio | Uso |
|---|---|---|
| `--fj-blue-600` sobre blanco | 7.6 | texto, enlaces, botón primario con texto blanco |
| `--fj-navy-950` sobre `--fj-gold-400` | 8.0 | CTA principal («Ver catálogo», «Comprar») |
| `--fj-steel-100` sobre `--fj-navy-950` | 13.3 | texto en header/footer |
| `--fj-blue-200` sobre `--fj-navy-950` | 7.2 | enlaces/acentos en header/footer |
| `--fj-gold-700` sobre blanco | 6.3 | precio tachado, etiquetas doradas |
| `--muted` sobre `--bg` | 5.5 | texto secundario |
| `--fj-blue-400` sobre blanco | **3.4** | ❌ no para texto normal; solo íconos, bordes, texto ≥ 24px |
| `--fj-gold-500` sobre blanco | **3.05** | ❌ nunca para texto |

Proporción aproximada: 60% claros (fondo/acero), 30% azul FJ (header, footer, primario), 10% oro (CTA, precio destacado, subrayados). El oro es escaso a propósito: si todo es dorado, nada destaca.

### Tipografía

- Display: **Saira Condensed** (600/700): letras cuadradas, eco del lettering del logo. Títulos, nav, precios, botones en mayúsculas con `letter-spacing` ~0.04em.
- Texto: **IBM Plex Sans** (400/500/600), ya cargada.
- Cargar ambas desde Google Fonts en `index.html` (reemplazar Barlow Condensed).
- Precios con `font-variant-numeric: tabular-nums`.

### Lenguaje visual

- Industrial y limpio: bordes rectos, radios bajos (inputs 4px, botones 2px, cards 4px). Sin pills `999px`.
- El «metal» (`--metal`) se usa con moderación: borde inferior del header, separadores, marco de la tarjeta de producto al hover. No glow, no sombras multicapa, no neón.
- Evitar el look genérico de IA: púrpura sobre blanco, emojis, gradientes arcoíris, dark mode forzado.
- Movimiento: 2–3 animaciones con intención (transición del carrusel, hover de producto, cambio de filtro). Todo respeta `prefers-reduced-motion`.
- **No usar logos de marcas de vehículos** (Chevrolet, Ford, Mazda, Toyota…) como gráfica. Las marcas se nombran en texto.

## Estructura de la página

### Header (sticky, 3 niveles en escritorio)

1. **Barra superior** fina (`--fj-navy-950`): tasa BCV del día (demo), horario, enlace WhatsApp.
2. **Barra principal** (blanco con borde inferior `--metal`): logo FJ 316 a la izquierda → buscador grande al centro (por nombre o código de tienda) → «Mi vehículo» (abre el selector) y WhatsApp a la derecha.
3. **Navegación de categorías** (`--fj-blue-600`): categorías padre del seed + «Todas».

En móvil (< 768px): logo + ícono de búsqueda + botón menú; el menú abre un drawer con categorías y contacto. El buscador se despliega bajo el header. Objetivos táctiles ≥ 44px.

### Body (home `/`), en este orden

1. **Hero carrusel** full-bleed (alto ~70vh escritorio, ~60svh móvil). 3–5 slides con foto real, overlay degradado `--fj-navy-950` → transparente, titular + frase + CTA. Autoplay 6s, pausa al hover/foco/pestaña oculta, flechas + puntos, teclado (←/→), swipe en táctil, `aria-roledescription="carousel"`, la primera imagen con `fetchpriority="high"` y las demás `loading="lazy"`. Sin autoplay con `prefers-reduced-motion`.
2. **Quiénes somos**: qué es FJ 316, dónde está, a qué se dedica (una frase fuerte + 3 pilares: repuestos y accesorios, existencia real, pagos en Venezuela).
3. **Categorías destacadas**: grilla de tarjetas (ícono/ilustración + nombre) que filtran el catálogo.
4. **Mi vehículo**: selector tipo/marca/modelo/año/versión (ya existe `VehiclePicker`).
5. **Catálogo** (`#catalogo`): filtros (sidebar en escritorio, drawer en móvil), contador de resultados, grilla de `ProductCard` (foto, código de tienda, nombre, precio USD, «le sirve a tu vehículo», disponibilidad, CTA). Estados vacío y agotado.
6. **Franja de confianza**: métodos de pago aceptados, atención por WhatsApp, retiro en tienda (demo).
7. **CTA final** a WhatsApp.

### Footer (`--fj-navy-950`)

4 columnas en escritorio, apiladas en móvil: (1) logo + razón social + RIF (demo) + frase; (2) categorías; (3) ayuda (cómo comprar, métodos de pago, reportar pago); (4) contacto (dirección, horario, WhatsApp, redes). Barra inferior con © año, «Repuestos y Accesorios FJ 316 C.A.» y la nota de datos de demostración.

### Otras rutas

Ficha, checkout y pedido usan el mismo header y footer (sin carrusel) y la misma paleta.

## Imágenes y assets

- Logo: `src/assets/brand/logo-fj316.svg` cuando esté digitalizado. Mientras tanto, usar un lockup de texto «FJ 316» con los tokens (no recortar ni pixelar el render de referencia). Referencia del logo: `docs/marca/logo-referencia.webp` (no se publica).
- Fotos del carrusel: `src/assets/hero/` (importarlas desde TS para que Vite las procese). Formato WebP, ~1920px de ancho, < 300 KB cada una, con `alt` descriptivo en español.
- Fotos recibidas hasta ahora: `mostrador-01.webp`, `mostrador-02.jpg`. **Ojo**: `mostrador-02.jpg` muestra logos de Mazda y Ford y un letrero «Importadora …» de otra empresa; confirmar que se puede usar o recortar/reemplazar antes de publicarla.
- Fotos de producto: mientras no haya imágenes reales, usar las ilustraciones de `PartFigure.tsx`.
- Favicon y `theme-color` (`#0c1f3b`) con la marca FJ 316.

## Contenido y tono

- Español de Venezuela, **tuteo** («tu vehículo», «escríbenos»). Sin voseo ni España.
- Frases cortas. Cada sección: un propósito, un título, una frase.
- Datos que no son reales todavía (RIF, dirección, teléfono, tasa BCV, IVA/IGTF) van en `seed.ts` con `demo: true` y se rotulan «dato de demostración» en la UI.

## Accesibilidad y responsive

- Breakpoints: 480 / 768 / 1024 / 1280px. Sin scroll horizontal en 360px.
- HTML semántico (`header`, `nav`, `main`, `footer`, un solo `h1` por página), foco visible con `--focus`, labels en todos los campos, `aria-live` en el contador de resultados.
- Verificar en cada cambio visual con la suite de Playwright:
  - `e2e/storefront.spec.ts`: flujos de negocio y contrato del DTO.
  - `e2e/layout.spec.ts`: 360, 390, 768, 1280, 1440 y 1920 px; overflow, objetivos táctiles ≥ 24px, imágenes rotas, un h1 y contraste AA. Capturas en `e2e/shots/r<UX_ROUND>-*`.
  - `e2e/edge.spec.ts`: teclado, foco, checkout en móvil, recarga.
- Todo test nuevo de una pantalla nueva va en esa suite; antes de cerrar un cambio visual, mirar las capturas, no solo el verde.
- Hooks y helpers no-componente van en archivos `.ts` propios (regla `react-refresh/only-export-components`).

## Antes de dar algo por terminado

1. `pnpm lint` sin errores.
2. `pnpm build` pasa.
3. `pnpm exec playwright test` pasa (o explicar por qué no se corrió).
4. Revisar la página en el navegador en escritorio y móvil.
5. Ningún hex fuera de `:root` (excepción: los SVG de `PartFigure.tsx` y `favicon.svg`, que usan los mismos hex de la paleta); ningún dato privado en la UI.

## Fuera de alcance (hasta que se pida)

Backend real / `fetch` al API, auth, panel admin, carrito multi-ítem, subida de imágenes, facturación fiscal, decodificar VIN, bot de WhatsApp.

## Por confirmar con el negocio

- Ciudad, dirección, horario, RIF real, WhatsApp y redes.
- Textos de «Quiénes somos» y de cada slide del carrusel.
- Logo final en SVG.
