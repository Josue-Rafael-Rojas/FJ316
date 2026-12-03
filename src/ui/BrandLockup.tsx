import { STORE_SHORT } from '../domain/siteContent.ts'

type Tone = 'light' | 'dark'
type Size = 'md' | 'xl'

/** Text lockup until the piston logo is digitized (src/assets/brand/logo-fj316.svg). */
export function BrandLockup({ tone = 'light', size = 'md' }: { tone?: Tone; size?: Size }) {
  return (
    <span className={`brand brand-${tone} brand-${size}`}>
      <span className="brand-badge" aria-hidden="true">
        <span className="brand-fj">FJ</span>
        <span className="brand-num">316</span>
      </span>
      <span className="brand-text">
        <strong>Repuestos y Accesorios</strong>
        <em>{STORE_SHORT} C.A.</em>
      </span>
    </span>
  )
}
