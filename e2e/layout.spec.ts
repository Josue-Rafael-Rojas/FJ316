import { expect, test } from '@playwright/test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { ROUND, VIEWPORTS, auditContrast, auditLayout, watchErrors } from './support/qa.ts'

/** Layout and accessibility QA across viewports. Writes screenshots + a metrics file per round. */

const PAGES = [
  { name: 'home', path: '/' },
  { name: 'product', path: '/p/pastillas-aveo' },
  { name: 'checkout', path: '/checkout/pastillas-aveo' },
] as const

const SHOTS = 'e2e/shots'

test.beforeAll(() => mkdirSync(SHOTS, { recursive: true }))

for (const viewport of VIEWPORTS) {
  test(`layout ${viewport.name} ${viewport.width}x${viewport.height}`, async ({ browser }) => {
    test.setTimeout(90_000)
    const context = await browser.newContext({ viewport, reducedMotion: 'reduce' })
    const page = await context.newPage()
    const errors = watchErrors(page)
    const report: Record<string, unknown> = {}

    for (const target of PAGES) {
      await page.goto(target.path)
      await page.waitForLoadState('networkidle')
      await page.evaluate(() => document.fonts.ready)
      const layout = await auditLayout(page)
      const contrast = await auditContrast(page)
      report[target.name] = { ...layout, contrast }
      await page.screenshot({ path: `${SHOTS}/r${ROUND}-${target.name}-${viewport.name}.png`, fullPage: target.name === 'home' })

      expect.soft(layout.overflowX, `${target.name}: scroll horizontal`).toBeLessThanOrEqual(0)
      expect.soft(layout.tinyTargets, `${target.name}: objetivos < 24px`).toEqual([])
      expect.soft(layout.brokenImages, `${target.name}: imágenes rotas`).toEqual([])
      expect.soft(layout.h1Count, `${target.name}: un solo h1 visible`).toBe(1)
      expect.soft(contrast, `${target.name}: contraste AA`).toEqual([])
    }

    writeFileSync(`${SHOTS}/r${ROUND}-metrics-${viewport.name}.json`, JSON.stringify(report, null, 2))
    expect(errors).toEqual([])
    await context.close()
  })
}

test('header fijo: buscador visible tras hacer scroll', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => window.scrollTo(0, 2400))
  await expect(page.getByTestId('search')).toBeInViewport()
  const top = await page.locator('.site-header').evaluate((el) => el.getBoundingClientRect().top)
  expect(top).toBe(0)
})

test('ancla al catálogo no queda tapada por el header fijo', async ({ page }) => {
  await page.goto('/')
  await page.locator('.catnav').getByRole('button', { name: 'Frenos' }).click()
  await page.waitForTimeout(900)
  const headerBottom = await page.locator('.site-header').evaluate((el) => el.getBoundingClientRect().bottom)
  const titleTop = await page.locator('#catalogo-title').evaluate((el) => el.getBoundingClientRect().top)
  expect(titleTop).toBeGreaterThanOrEqual(headerBottom)
})

test.describe('móvil', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('menú lateral abre, navega y cierra con Escape', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Abrir menú' }).click()
    const drawer = page.locator('#mobile-menu')
    await expect(drawer).toBeVisible()
    await expect(page.getByRole('button', { name: 'Cerrar menú' })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(drawer).toHaveCount(0)
    await page.getByRole('button', { name: 'Abrir menú' }).click()
    await drawer.getByRole('button', { name: 'Suspensión' }).click()
    await expect(drawer).toHaveCount(0)
    await expect(page).toHaveURL(/#catalogo$/)
    await expect(page.locator('#catalogo [data-code="AMO-TUC"]')).toBeVisible()
  })

  test('filtros del catálogo se despliegan con el botón', async ({ page }) => {
    await page.goto('/#catalogo')
    const filters = page.locator('#catalog-filters')
    await expect(filters).toBeHidden()
    await page.locator('#catalogo').getByRole('button', { name: 'Filtros' }).click()
    await expect(filters).toBeVisible()
    await filters.getByRole('button', { name: 'Motor' }).click()
    await expect(page.locator('#catalogo [data-code="BOM-OPT"]')).toBeVisible()
    await expect(page.locator('#catalogo [data-code="PAS-AVE"]')).toHaveCount(0)
  })

  test('carrusel responde al deslizamiento', async ({ page }) => {
    await page.goto('/')
    await page.getByTestId('hero-pause').click()
    const hero = page.getByTestId('hero')
    const box = await hero.boundingBox()
    if (!box) throw new Error('hero sin caja')
    await hero.dispatchEvent('touchstart', { touches: [{ identifier: 1, clientX: box.x + 300, clientY: box.y + 200 }] })
    await hero.dispatchEvent('touchend', { changedTouches: [{ identifier: 1, clientX: box.x + 60, clientY: box.y + 200 }] })
    await expect(page.locator('[data-testid="hero-slide"][data-active="true"]')).toContainText('Dinos tu carro')
  })
})
