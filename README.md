# Repuestos y Accesorios FJ 316 C.A. — tienda web

Tienda pública a medida (vitrina + compra de un ítem) para FJ 316, venta de repuestos y accesorios para carros multimarca en Venezuela. Sin backend: el estado es local y vuelve al seed al recargar. El contrato vive en `src/domain/seed.ts`, `publicView.ts` y `actions.ts` para sustituirlo después por el API de Refakto.

## Correr

```bash
pnpm install
pnpm dev
```

## Rutas

- `/` inicio: carrusel, quiénes somos, categorías, mi vehículo, catálogo, cómo comprar
- `/p/:slug` ficha
- `/checkout/:slug` pedido de un ítem
- `/pedido/PED-000001` comprobante y reporte de pago

## Pruebas

```bash
pnpm lint
pnpm build
pnpm exec playwright test          # usa Microsoft Edge instalado
UX_ROUND=4 pnpm exec playwright test   # nombra las capturas de e2e/shots con r4-
```

- `e2e/storefront.spec.ts`: flujos (carrusel, búsqueda, vehículo, categorías, orden, compra, contrato del DTO).
- `e2e/layout.spec.ts`: 6 tamaños de pantalla; overflow, objetivos táctiles, imágenes, h1 y contraste AA. Deja capturas y métricas en `e2e/shots/`.
- `e2e/edge.spec.ts`: teclado, foco, checkout en móvil, recarga.

Con `PW_CHANNEL=chromium` usa el Chromium de Playwright (antes: `pnpm exec playwright install chromium`).

## Demo vs contrato

Demostración: RIF, dirección, WhatsApp, horario, cuentas de cobro, IVA, IGTF y tasa BCV (`demo: true` en el seed). No es una factura ni la tasa oficial.

El DTO público no incluye `partId`, `costUsd`, `codeRaw`, código internacional ni `storageKey`. La búsqueda sí usa el código privado por detrás.

## Probar a mano

1. Mi vehículo: Chevrolet → Aveo → 2012 → versión manual. El sensor del Aveo automático desaparece; el terminal sigue y dice «Le sirve a tu carro». Los accesorios dicen «Accesorio universal».
2. Busca `96407600` en el header. Aparece `TER-AVE` y ese código no se muestra en la ficha.
3. Compra el terminal (queda 1). Confirmar dos veces deja un solo `PED-000001`. La ficha pasa a agotado.
4. En el pedido, reporta el pago. El comprobante queda `PENDING` y el pedido sigue `PENDING_PAYMENT`.
5. `FOR-VOL` (forro de volante) arranca agotado.
