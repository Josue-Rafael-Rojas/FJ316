import { expect, test, type Page } from '@playwright/test'
import { watchErrors } from './support/qa.ts'

/** Functional QA: header, carousel, search, vehicle fit, categories, sort, purchase flow, data contract. */

const catalogCodes = (page: Page) =>
  page.locator('#catalogo [data-testid="product-card"]').evaluateAll((cards) => cards.map((card) => card.getAttribute('data-code')))

test.describe('vitrina FJ 316', () => {
  test('marca, header, footer y sin errores de consola', async ({ page }) => {
    const errors = watchErrors(page)
    await page.goto('/')
    await expect(page).toHaveTitle(/FJ 316/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Repuestos para tu carro/)
    await expect(page.getByTestId('rate')).toContainText('Tasa BCV')
    await expect(page.locator('.site-header')).toBeVisible()
    await expect(page.locator('.catnav').getByRole('button', { name: 'Accesorios' })).toBeVisible()
    await expect(page.locator('.site-footer')).toContainText('Repuestos y Accesorios FJ 316 C.A.')
    await expect(page.locator('body')).not.toContainText(/Valle|Chevrolet necesita/)
    expect(errors).toEqual([])
  })

  test('carrusel: flechas, puntos, teclado y pausa', async ({ page }) => {
    await page.goto('/')
    const active = page.locator('[data-testid="hero-slide"][data-active="true"]')
    await expect(active).toHaveCount(1)
    await expect(active).toContainText('Repuestos para tu carro')
    await page.getByTestId('hero-pause').click()
    await page.getByTestId('hero-next').click()
    await expect(active).toContainText('Dinos tu carro')
    await page.getByRole('button', { name: 'Ir a la diapositiva 3' }).click()
    await expect(active).toContainText('Paga como te quede mejor')
    await page.getByTestId('hero-next').focus()
    await page.keyboard.press('ArrowRight')
    await expect(active).toContainText('Repuestos para tu carro')
    await page.keyboard.press('ArrowLeft')
    await expect(active).toContainText('Paga como te quede mejor')
    // Hidden slides must not be reachable by keyboard.
    await expect(page.locator('[data-testid="hero-slide"][data-active="false"]').first()).toHaveAttribute('inert', '')
  })

  test('carrusel avanza solo y se detiene con movimiento reducido', async ({ browser }) => {
    const moving = await browser.newPage()
    await moving.clock.install()
    await moving.goto('/')
    await moving.mouse.move(5, 795)
    await moving.clock.runFor(6500)
    await expect(moving.locator('[data-testid="hero-slide"][data-active="true"]')).toContainText('Dinos tu carro')
    await moving.close()

    const context = await browser.newContext({ reducedMotion: 'reduce' })
    const still = await context.newPage()
    await still.clock.install()
    await still.goto('http://localhost:5173/')
    await still.clock.runFor(13000)
    await expect(still.locator('[data-testid="hero-slide"][data-active="true"]')).toContainText('Repuestos para tu carro')
    await expect(still.getByTestId('hero-pause')).toHaveCount(0)
    await context.close()
  })

  test('búsqueda por código privado: encuentra y no lo muestra', async ({ page }) => {
    await page.goto('/')
    await page.getByTestId('search').fill('96407600')
    await page.getByTestId('search').press('Enter')
    await expect(page).toHaveURL(/#catalogo$/)
    await expect.poll(() => catalogCodes(page)).toEqual(['TER-AVE'])
    await expect(page.locator('#catalogo .catalog-grid')).not.toContainText('96407600')
    await expect(page.locator('#catalogo .catalog-grid')).not.toContainText('9640-7600')
    await page.getByRole('button', { name: 'Quitar' }).click()
    await expect(page.getByTestId('result-count')).toHaveText('22 productos')
  })

  test('búsqueda sin resultados muestra estado vacío', async ({ page }) => {
    await page.goto('/')
    await page.getByTestId('search').fill('turbo intercooler')
    await expect(page.getByTestId('empty')).toBeVisible()
    await expect(page.getByTestId('result-count')).toHaveText('0 productos')
  })

  test('mi vehículo: Aveo 2012 manual filtra por compatibilidad', async ({ page }) => {
    await page.goto('/')
    const picker = page.locator('#vehiculo')
    await expect(picker.getByLabel('Tipo')).toHaveCount(0)
    await picker.getByLabel('Marca').selectOption({ label: 'Chevrolet' })
    await picker.getByLabel('Modelo').selectOption({ label: 'Aveo' })
    await picker.getByLabel('Año').selectOption('2012')
    await picker.getByLabel('Versión').selectOption({ index: 1 })
    await expect(page.getByTestId('vehicle-summary')).toContainText('Chevrolet · Aveo · 2012')
    await expect(page.getByTestId('vehicle-button')).toContainText('Chevrolet Aveo 2012')
    const codes = await catalogCodes(page)
    expect(codes).toEqual(expect.arrayContaining(['TER-AVE', 'PAS-AVE', 'ACE-20W50', 'ALF-UNI']))
    expect(codes).not.toContain('SEN-AVE')
    expect(codes).not.toContain('AIR-SPK')
    expect(codes).not.toContain('PAS-COR')
    await expect(page.locator('[data-code="TER-AVE"]')).toContainText('Le sirve a tu carro')
    await expect(page.locator('[data-code="ALF-UNI"]')).toContainText('Accesorio universal')

    await picker.getByLabel('Marca').selectOption({ label: 'Toyota' })
    await expect(picker.getByLabel('Modelo')).toHaveValue('')
    await picker.getByLabel('Modelo').selectOption({ label: 'Corolla' })
    await picker.getByLabel('Año').selectOption('2012')
    await expect(page.locator('#catalogo [data-code="PAS-COR"]')).toBeVisible()
    await expect(page.locator('#catalogo [data-code="TER-AVE"]')).toHaveCount(0)
    await picker.getByRole('button', { name: 'Quitar vehículo' }).click()
    await expect(page.getByTestId('vehicle-button')).toContainText('Mi vehículo')
  })

  test('navegación de categorías filtra y lleva al catálogo', async ({ page }) => {
    await page.goto('/')
    await page.locator('.catnav').getByRole('button', { name: 'Accesorios' }).click()
    await expect(page).toHaveURL(/#catalogo$/)
    await expect.poll(() => catalogCodes(page)).toEqual(expect.arrayContaining(['ALF-UNI', 'PLU-2218', 'BOM-H4', 'CAR-USB', 'FOR-VOL']))
    expect((await catalogCodes(page)).length).toBe(5)
    await page.locator('#catalog-filters').getByRole('button', { name: 'Iluminación' }).click()
    await expect.poll(() => catalogCodes(page)).toEqual(['BOM-H4'])
    await page.getByTestId('category-tile').filter({ hasText: 'Frenos' }).click()
    await expect.poll(() => catalogCodes(page)).toEqual(expect.arrayContaining(['PAS-AVE', 'PAS-COR', 'DIS-HLX']))
  })

  test('ordenar por precio y agotados al final', async ({ page }) => {
    await page.goto('/')
    await page.getByTestId('sort').selectOption('price-asc')
    const prices = await page.locator('#catalogo [data-testid="product-card"] .price strong').allTextContents()
    const values = prices.map((text) => Number(text.replace(/[^\d,]/g, '').replace(',', '.')))
    const inStock = values.slice(0, -1)
    expect(inStock).toEqual([...inStock].sort((a, b) => a - b))
    await expect(page.locator('#catalogo [data-testid="product-card"]').last()).toHaveAttribute('data-code', 'FOR-VOL')
  })

  test('producto agotado no se puede comprar', async ({ page }) => {
    await page.goto('/p/forro-volante')
    await expect(page.getByTestId('available')).toHaveText('Agotado')
    await expect(page.getByTestId('out-of-stock')).toBeDisabled()
    await page.goto('/checkout/forro-volante')
    await expect(page.getByTestId('out-of-stock')).toBeVisible()
    await expect(page.getByTestId('place-order')).toHaveCount(0)
  })

  test('compra de la última unidad, doble confirmación y reporte de pago', async ({ page }) => {
    const errors = watchErrors(page)
    await page.goto('/p/terminal-aveo')
    await expect(page.getByTestId('available')).toHaveText('1 disponible')
    await expect(page.locator('main')).not.toContainText('96407600')
    await page.getByRole('link', { name: 'Comprar', exact: true }).click()
    await page.waitForURL('**/checkout/terminal-aveo')
    await page.getByLabel('Nombre').fill('María Pérez')
    await page.getByLabel('Teléfono').fill('+584121234567')
    await page.getByLabel('Número').fill('18456789')
    await page.getByLabel('Método de pago').selectOption({ label: 'Zelle' })
    await expect(page.locator('.totals')).toContainText('IGTF (demo)')
    await page.getByTestId('place-order').evaluate((button: HTMLButtonElement) => {
      button.click()
      button.click()
    })
    await page.waitForURL('**/pedido/PED-000001')
    await expect(page.getByTestId('order-code')).toHaveText('PED-000001')
    await expect(page.getByTestId('order-status')).toHaveAttribute('data-status', 'PENDING_PAYMENT')

    await page.goBack()
    await page.goBack()
    await expect(page).toHaveURL(/\/p\/terminal-aveo/)
    await expect(page.getByTestId('out-of-stock')).toBeVisible()

    await page.goForward()
    await page.goForward()
    await page.getByLabel('Referencia').fill('884421')
    await page.getByTestId('report-payment').click()
    await expect(page.getByTestId('payment-status')).toHaveAttribute('data-status', 'PENDING')
    await expect(page.getByTestId('order-status')).toHaveAttribute('data-status', 'PENDING_PAYMENT')
    await expect(page.getByTestId('report-payment')).toHaveCount(0)
    expect(errors).toEqual([])
  })

  test('checkout valida campos obligatorios', async ({ page }) => {
    await page.goto('/checkout/pastillas-aveo')
    await page.getByLabel('Teléfono').fill('')
    await page.getByTestId('place-order').click()
    await expect(page).toHaveURL(/\/checkout\/pastillas-aveo/)
    const invalid = await page.locator('form :invalid').count()
    expect(invalid).toBeGreaterThan(0)
  })

  test('el DTO público no filtra datos internos al HTML', async ({ page }) => {
    for (const path of ['/', '/p/pastillas-aveo', '/checkout/pastillas-aveo']) {
      await page.goto(path)
      const html = await page.content()
      expect(html, path).not.toMatch(/part-pads-aveo|INT-DEMO|t-fj316\/products|9640-5129|14\.20/)
    }
  })

  test('rutas desconocidas muestran 404 amable', async ({ page }) => {
    await page.goto('/no-existe')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Esa página no está.')
    await page.goto('/p/no-existe')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Esa pieza no está')
  })
})
