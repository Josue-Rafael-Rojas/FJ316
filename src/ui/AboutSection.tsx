import { ABOUT } from '../domain/siteContent.ts'
import { Icon, type IconName } from './Icon.tsx'

const PILLAR_ICONS: IconName[] = ['layers', 'store', 'chat']

export function AboutSection() {
  return (
    <section className="section about" id="nosotros" aria-labelledby="nosotros-title">
      <div className="wrap about-grid">
        <div className="about-intro">
          <p className="kicker kicker-ink">{ABOUT.kicker}</p>
          <h2 id="nosotros-title" className="section-title">{ABOUT.title}</h2>
          <p className="lede">{ABOUT.text}</p>
        </div>
        <ul className="pillars">
          {ABOUT.pillars.map((pillar, index) => (
            <li key={pillar.title} className="pillar">
              <span className="pillar-icon"><Icon name={PILLAR_ICONS[index % PILLAR_ICONS.length]} /></span>
              <h3>{pillar.title}</h3>
              <p>{pillar.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
