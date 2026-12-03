import { activeAccounts } from '../domain/catalog.ts'
import { paymentLabel } from '../domain/labels.ts'
import { HOW_TO_BUY } from '../domain/siteContent.ts'
import { useStore } from '../domain/useStore.ts'
import { Icon } from './Icon.tsx'

export function HowToBuySection() {
  const { state } = useStore()
  return (
    <section className="section how" id="como-comprar" aria-labelledby="como-title">
      <div className="wrap">
        <p className="kicker kicker-ink">{HOW_TO_BUY.kicker}</p>
        <h2 id="como-title" className="section-title">{HOW_TO_BUY.title}</h2>
        <ol className="steps">
          {HOW_TO_BUY.steps.map((step, index) => (
            <li key={step.title} className="step">
              <span className="step-num" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <div className="pay-strip">
          <p className="pay-title">Aceptamos</p>
          <ul className="pay-list">
            {activeAccounts(state).map((row) => (
              <li key={row.id}><Icon name="check" />{paymentLabel(row.method)}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
