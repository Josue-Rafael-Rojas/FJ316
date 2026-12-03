import { whatsappUrl } from '../domain/contact.ts'
import { CLOSING_CTA, WHATSAPP_GREETING } from '../domain/siteContent.ts'
import { useStore } from '../domain/useStore.ts'
import { Icon } from './Icon.tsx'

export function ClosingCta() {
  const { state } = useStore()
  return (
    <section className="closing" aria-labelledby="closing-title">
      <div className="wrap closing-row">
        <div>
          <h2 id="closing-title" className="section-title">{CLOSING_CTA.title}</h2>
          <p>{CLOSING_CTA.text}</p>
        </div>
        <a className="btn btn-cta" href={whatsappUrl(state.demoBranding.whatsappPhone, WHATSAPP_GREETING)} target="_blank" rel="noreferrer">
          <Icon name="whatsapp" />{CLOSING_CTA.label}
        </a>
      </div>
    </section>
  )
}
