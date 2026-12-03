import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { latestRate, parentCategories, vehicleShortLabel } from '../domain/catalog.ts'
import { rateHeadline, whatsappUrl } from '../domain/contact.ts'
import { WHATSAPP_GREETING } from '../domain/siteContent.ts'
import { useStore } from '../domain/useStore.ts'
import { BrandLockup } from './BrandLockup.tsx'
import { Icon } from './Icon.tsx'
import { Link } from './router.tsx'
import { useCatalogNavigation } from './useCatalogNavigation.ts'
import { useRouter } from './useRouter.ts'

export function SiteHeader() {
  const { state } = useStore()
  const branding = state.demoBranding
  const wa = whatsappUrl(branding.whatsappPhone, WHATSAPP_GREETING)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const closeMenu = useCallback(() => {
    setMenuOpen(false)
    menuButton.current?.focus({ preventScroll: true })
  }, [])

  return (
    <>
      <div className="topbar">
        <div className="wrap topbar-row">
          <p data-testid="rate">{rateHeadline(latestRate(state))}</p>
          <p className="topbar-hours">{branding.hours}</p>
          <a href={wa} target="_blank" rel="noreferrer" className="topbar-wa">
            <Icon name="whatsapp" /> WhatsApp
          </a>
        </div>
      </div>
      <header className="site-header">
        <div className="wrap mainbar">
          <button
            ref={menuButton}
            type="button"
            className="icon-btn menu-btn"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen(true)}
          >
            <Icon name="menu" />
            <span className="sr-only">Abrir menú</span>
          </button>
          <Link to="/" className="brand-link" aria-label="FJ 316, ir al inicio">
            <BrandLockup />
          </Link>
          <HeaderSearch />
          <VehicleButton />
          <a href={wa} target="_blank" rel="noreferrer" className="icon-btn wa-btn">
            <Icon name="whatsapp" />
            <span className="wa-label">WhatsApp</span>
          </a>
        </div>
        <CategoryNav />
      </header>
      <MobileMenu open={menuOpen} onClose={closeMenu} whatsapp={wa} />
    </>
  )
}

function HeaderSearch() {
  const { state, setQuery } = useStore()
  const { showSearch } = useCatalogNavigation()

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    showSearch(state.ui.query)
  }

  return (
    <form className="header-search" role="search" onSubmit={onSubmit}>
      <label htmlFor="site-search" className="sr-only">Buscar repuestos</label>
      <input
        id="site-search"
        type="search"
        data-testid="search"
        value={state.ui.query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Busca pieza o código"
        autoComplete="off"
      />
      <button type="submit" className="search-submit">
        <Icon name="search" />
        <span className="sr-only">Buscar</span>
      </button>
    </form>
  )
}

function VehicleButton() {
  const { state } = useStore()
  const label = vehicleShortLabel(state, state.ui.vehicle)
  return (
    <Link to="/#vehiculo" className="vehicle-btn" data-testid="vehicle-button">
      <Icon name="car" />
      <span>
        <small>{label ? 'Tu vehículo' : 'Filtra por'}</small>
        <strong>{label || 'Mi vehículo'}</strong>
      </span>
    </Link>
  )
}

function CategoryNav() {
  const { state } = useStore()
  const { showCategory } = useCatalogNavigation()
  const { path } = useRouter()
  const selected = path === '/' ? state.ui.categoryId : undefined
  return (
    <nav className="catnav" aria-label="Categorías">
      <ul className="wrap catnav-list">
        <li>
          <button type="button" aria-pressed={selected === null} onClick={() => showCategory(null)}>Todo</button>
        </li>
        {parentCategories(state).map((category) => (
          <li key={category.id}>
            <button type="button" aria-pressed={selected === category.id} onClick={() => showCategory(category.id)}>
              {category.name}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function MobileMenu({ open, onClose, whatsapp }: { open: boolean; onClose: () => void; whatsapp: string }) {
  const { state } = useStore()
  const { showCategory } = useCatalogNavigation()
  const { navigate } = useRouter()

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.classList.add('no-scroll')
    document.getElementById('mobile-menu-close')?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.classList.remove('no-scroll')
    }
  }, [open, onClose])

  if (!open) return null

  const go = (to: string) => {
    onClose()
    navigate(to)
  }

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <nav
        id="mobile-menu"
        className="drawer"
        aria-label="Menú"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="drawer-head">
          <BrandLockup tone="dark" />
          <button id="mobile-menu-close" type="button" className="icon-btn" onClick={onClose}>
            <Icon name="close" />
            <span className="sr-only">Cerrar menú</span>
          </button>
        </div>
        <p className="drawer-title">Categorías</p>
        <ul className="drawer-list">
          <li><button type="button" onClick={() => { onClose(); showCategory(null) }}>Todo el catálogo</button></li>
          {parentCategories(state).map((category) => (
            <li key={category.id}>
              <button type="button" onClick={() => { onClose(); showCategory(category.id) }}>{category.name}</button>
            </li>
          ))}
        </ul>
        <p className="drawer-title">La tienda</p>
        <ul className="drawer-list">
          <li><button type="button" onClick={() => go('/#vehiculo')}>Mi vehículo</button></li>
          <li><button type="button" onClick={() => go('/#como-comprar')}>Cómo comprar</button></li>
          <li><button type="button" onClick={() => go('/#nosotros')}>Quiénes somos</button></li>
          <li><a href={whatsapp} target="_blank" rel="noreferrer">Escribir por WhatsApp</a></li>
        </ul>
      </nav>
    </div>
  )
}
