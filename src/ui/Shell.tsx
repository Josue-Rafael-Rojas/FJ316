import type { ReactNode } from 'react'
import { SiteFooter } from './SiteFooter.tsx'
import { SiteHeader } from './SiteHeader.tsx'

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="shell">
      <a href="#contenido" className="skip-link">Saltar al contenido</a>
      <SiteHeader />
      <main id="contenido">{children}</main>
      <SiteFooter />
    </div>
  )
}
