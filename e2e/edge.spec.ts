import { expect, test } from '@playwright/test'
import { watchErrors } from './support/qa.ts'

/** Round 3 QA: keyboard, focus management, mobile checkout, reload, titles. */

test('teclado: el primer Tab es «Saltar al contenido» y lleva al main', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Saltar al contenido' })
  await expect(skip).toBeFocused()
  await expect(skip).toBeInViewport()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#contenido$/)
})

test('teclado: se puede filtrar y abrir una ficha sin mouse', async ({ page }) => {
  await page.goto('/')
  await page.locator('.catnav').getByRole('button', { name: 'Filtros' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#catalogo [data-code="FIL-CRZ"]')).toBeVisible()
  await page.locator('#catalogo [data-code="FIL-CRZ"]').focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/p\/filtro-aceite-cruze$/)
  await expect(page).toHaveTitle('Filtro de aceite Cruze · FJ 316 · Repuestos y accesorios')
})

test.describe('móvil', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('al cerrar el menú el foco vuelve al botón que lo abrió', async ({ page }) => {
    await page.goto('/')
    const trigger = page.getByRole('button', { name: 'Abrir menú' })
    await trigger.click()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await page.getByRole('button', { name: 'Cerrar menú' }).click()
    await expect(trigger).toBeFocused()
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(page.locator('body')).not.toHaveClass(/no-scroll/)
  })

  test('el menú no se re-enfoca solo mientras está abierto', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Abrir menú' }).click()
    const frenos = page.locator('#mobile-menu').getByRole('button', { name: 'Frenos' })
    await frenos.focus()
    await page.waitForTimeout(400)
    await expect(frenos).toBeFocused()
  })

  test('checkout completo en el teléfono: la barra fija no tapa el formulario', async ({ page }) => {
    const errors = watchErrors(page)
    await page.goto('/p/bujias-cruze')
    await page.getByRole('link', { name: 'Comprar', exact: true }).click()
    await page.getByLabel('Nombre').fill('Luis Gómez')
    await page.getByLabel('Teléfono').fill('+584241112233')
    await page.getByLabel('Documento').selectOption('E')
    await page.getByLabel('Número').fill('84512345')
    const methodSelect = page.getByLabel('Método de pago')
    await methodSelect.scrollIntoViewIfNeeded()
    const selectBox = await methodSelect.boundingBox()
    const barBox = await page.locator('.confirm-bar').boundingBox()
    expect(selectBox && barBox && selectBox.y + selectBox.height <= barBox.y).toBeTruthy()
    await page.getByTestId('place-order').click()
    await page.waitForURL('**/pedido/PED-000001')
    await expect(page.getByTestId('order-code')).toBeInViewport()
    expect(errors).toEqual([])
  })
})

test('recargar un pedido de demostración explica por qué no aparece', async ({ page }) => {
  await page.goto('/p/aceite-5w30')
  await page.getByRole('link', { name: 'Comprar', exact: true }).click()
  await page.getByLabel('Nombre').fill('Ana Díaz')
  await page.getByLabel('Teléfono').fill('+584149998877')
  await page.getByLabel('Número').fill('20111222')
  await page.getByTestId('place-order').click()
  await page.waitForURL('**/pedido/PED-000001')
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ese pedido no está en esta tienda.')
  await expect(page.locator('main')).toContainText('Si recargaste la página')
})

test('ninguna imagen del carrusel bloquea la carga: solo la primera es prioritaria', async ({ page }) => {
  await page.goto('/')
  const priorities = await page.locator('.hero-img').evaluateAll((imgs) =>
    imgs.map((img) => [img.getAttribute('fetchpriority'), img.getAttribute('loading')]),
  )
  expect(priorities[0]).toEqual(['high', 'eager'])
  for (const rest of priorities.slice(1)) expect(rest).toEqual(['low', 'lazy'])
  const alts = await page.locator('.hero-img').evaluateAll((imgs) => imgs.map((img) => img.getAttribute('alt')))
  for (const alt of alts) expect(alt?.length).toBeGreaterThan(10)
})
