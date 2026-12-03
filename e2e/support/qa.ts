import type { Page } from '@playwright/test'

export const ROUND = process.env.UX_ROUND ?? '1'

export const VIEWPORTS = [
  { name: 'phone-s', width: 360, height: 740 },
  { name: 'phone', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'laptop', width: 1280, height: 800 },
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'wide', width: 1920, height: 1080 },
] as const

/** Collects console errors and uncaught exceptions for the whole test. */
export function watchErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`)
  })
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
  return errors
}

export interface LayoutAudit {
  overflowX: number
  tinyTargets: { label: string; w: number; h: number }[]
  smallTargets: { label: string; w: number; h: number }[]
  brokenImages: string[]
  h1Count: number
}

/** Horizontal overflow, WCAG 2.5.8 target size (24px hard floor, 44px advisory), broken images, h1 count. */
export function auditLayout(page: Page): Promise<LayoutAudit> {
  return page.evaluate(() => {
    const visible = (el: Element) => {
      const style = getComputedStyle(el)
      const rect = el.getBoundingClientRect()
      return style.visibility !== 'hidden' && style.display !== 'none' && rect.width > 0 && rect.height > 0
    }
    const inlineText = (el: Element) => el.tagName === 'A' && Boolean(el.closest('p'))
    const targets = [...document.querySelectorAll('a, button, input, select, summary')]
      .filter((el) => visible(el) && !el.closest('[inert]') && !inlineText(el))
      .map((el) => {
        const rect = el.getBoundingClientRect()
        const label = (el.getAttribute('aria-label') || el.textContent || (el as HTMLInputElement).placeholder || el.tagName).trim().slice(0, 40)
        return { label, w: Math.round(rect.width), h: Math.round(rect.height) }
      })
    const doc = document.documentElement
    return {
      overflowX: doc.scrollWidth - doc.clientWidth,
      tinyTargets: targets.filter((t) => t.h < 24 || t.w < 24),
      smallTargets: targets.filter((t) => t.h < 40),
      brokenImages: [...document.images].filter((img) => img.complete && img.naturalWidth === 0 && img.loading !== 'lazy').map((img) => img.src),
      h1Count: [...document.querySelectorAll('h1')].filter(visible).length,
    }
  })
}

export interface ContrastIssue { text: string; ratio: number; fg: string; bg: string; large: boolean }

/** WCAG AA contrast on solid backgrounds. Text over photos or gradients is skipped (checked by eye in the screenshots). */
export function auditContrast(page: Page): Promise<ContrastIssue[]> {
  return page.evaluate(() => {
    type Rgba = { r: number; g: number; b: number; a: number }
    const parse = (value: string): Rgba | null => {
      const match = value.match(/rgba?\(([^)]+)\)/)
      if (!match) return null
      const [r, g, b, a = 1] = match[1].split(/[\s,/]+/).filter(Boolean).map(Number)
      return { r, g, b, a }
    }
    const channel = (v: number) => {
      const c = v / 255
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    }
    const lum = (c: Rgba) => 0.2126 * channel(c.r) + 0.7152 * channel(c.g) + 0.0722 * channel(c.b)
    const backgroundOf = (start: Element): Rgba | 'image' => {
      let node: Element | null = start
      while (node) {
        const style = getComputedStyle(node)
        if (style.backgroundImage !== 'none') return 'image'
        const color = parse(style.backgroundColor)
        if (color && color.a > 0.95) return color
        node = node.parentElement
      }
      return { r: 255, g: 255, b: 255, a: 1 }
    }
    const issues: ContrastIssue[] = []
    const all = document.body.querySelectorAll('*')
    for (const el of all) {
      const ownText = [...el.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent ?? '').join('').trim()
      if (!ownText) continue
      if (el.closest('[aria-hidden="true"], .sr-only, [inert], svg')) continue
      const style = getComputedStyle(el)
      const rect = el.getBoundingClientRect()
      if (style.visibility === 'hidden' || style.display === 'none' || rect.width === 0 || Number(style.opacity) < 0.95) continue
      const fg = parse(style.color)
      const bg = backgroundOf(el)
      if (!fg || fg.a < 0.95 || bg === 'image') continue
      const [hi, lo] = [lum(fg), lum(bg)].sort((a, b) => b - a)
      const ratio = (hi + 0.05) / (lo + 0.05)
      const size = parseFloat(style.fontSize)
      const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700)
      if (ratio < (large ? 3 : 4.5)) {
        issues.push({ text: ownText.slice(0, 40), ratio: Math.round(ratio * 100) / 100, fg: style.color, bg: `rgb(${bg.r}, ${bg.g}, ${bg.b})`, large })
      }
    }
    return issues
  })
}
