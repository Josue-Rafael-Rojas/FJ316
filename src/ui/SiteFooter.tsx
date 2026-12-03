import { activeAccounts, parentCategories } from '../domain/catalog.ts'
import { whatsappUrl } from '../domain/contact.ts'
import { paymentLabel } from '../domain/labels.ts'
import { DEMO_NOTICE, FOOTER_HELP, STORE_TITLE, WHATSAPP_GREETING } from '../domain/siteContent.ts'
import { useStore } from '../domain/useStore.ts'
import { BrandLockup } from './BrandLockup.tsx'
import { Link } from './router.tsx'
import { useCatalogNavigation } from './useCatalogNavigation.ts'

export function SiteFooter() {
  const { state } = useStore()
  const { showCategory } = useCatalogNavigation()
  const branding = state.demoBranding
  const wa = whatsappUrl(branding.whatsappPhone, WHATSAPP_GREETING)
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <section className="footer-brand">
          <BrandLockup tone="dark" />
          <p>Repuestos y accesorios para carros de todas las marcas, con existencia en tienda.</p>
          <p className="footer-legal">{branding.legalName}<br />RIF {branding.rif} <span className="demo-tag">demo</span></p>
        </section>
        <section>
          <h2>Categorías</h2>
          <ul>
            {parentCategories(state).map((category) => (
              <li key={category.id}>
                <button type="button" className="footer-link" onClick={() => showCategory(category.id)}>{category.name}</button>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Ayuda</h2>
          <ul>
            {FOOTER_HELP.map((item) => (
              <li key={item.to}><Link to={item.to} className="footer-link">{item.label}</Link></li>
            ))}
          </ul>
          <p className="footer-pay">{activeAccounts(state).map((row) => paymentLabel(row.method)).join(' · ')}</p>
        </section>
        <section>
          <h2>Contacto</h2>
          <ul>
            <li>{branding.address} <span className="demo-tag">demo</span></li>
            <li>{branding.city}</li>
            <li>{branding.hours}</li>
            <li><a href={wa} target="_blank" rel="noreferrer" className="footer-link">WhatsApp {branding.whatsappPhone}</a></li>
          </ul>
        </section>
      </div>
      <div className="footer-bottom">
        <div className="wrap footer-bottom-row">
          <p>© {year} {STORE_TITLE}</p>
          <p>{DEMO_NOTICE}</p>
        </div>
      </div>
    </footer>
  )
}
