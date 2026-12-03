import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from 'react'
import { whatsappUrl } from '../domain/contact.ts'
import { HERO_AUTOPLAY_MS, WHATSAPP_GREETING, type HeroSlide, type SlideAction } from '../domain/siteContent.ts'
import { useStore } from '../domain/useStore.ts'
import { BrandLockup } from './BrandLockup.tsx'
import { Icon } from './Icon.tsx'
import { Link } from './router.tsx'
import { usePrefersReducedMotion } from './usePrefersReducedMotion.ts'

const SWIPE_MIN_PX = 48

export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0)
  const [hoverPaused, setHoverPaused] = useState(false)
  const [userPaused, setUserPaused] = useState(false)
  const [hidden, setHidden] = useState(false)
  const reducedMotion = usePrefersReducedMotion()
  const touchStartX = useRef<number | null>(null)
  const count = slides.length
  const playing = !userPaused && !reducedMotion && count > 1

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  useEffect(() => {
    if (!playing || hoverPaused || hidden) return
    const timer = window.setTimeout(() => setIndex((current) => (current + 1) % count), HERO_AUTOPLAY_MS)
    return () => window.clearTimeout(timer)
  }, [index, playing, hoverPaused, hidden, count])

  const go = (next: number) => setIndex((next + count) % count)

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowLeft') go(index - 1)
    if (event.key === 'ArrowRight') go(index + 1)
  }

  function onTouchEnd(event: TouchEvent) {
    const start = touchStartX.current
    touchStartX.current = null
    if (start == null) return
    const delta = event.changedTouches[0].clientX - start
    if (Math.abs(delta) < SWIPE_MIN_PX) return
    go(delta < 0 ? index + 1 : index - 1)
  }

  return (
    <section
      className="hero"
      aria-roledescription="carrusel"
      aria-label="Destacados de FJ 316"
      data-testid="hero"
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocus={() => setHoverPaused(true)}
      onBlur={() => setHoverPaused(false)}
      onKeyDown={onKeyDown}
      onTouchStart={(event) => { touchStartX.current = event.touches[0].clientX }}
      onTouchEnd={onTouchEnd}
    >
      <div className="hero-track" aria-live={playing ? 'off' : 'polite'}>
        {slides.map((slide, slideIndex) => (
          <Slide key={slide.id} slide={slide} position={slideIndex} total={count} active={slideIndex === index} />
        ))}
      </div>
      {count > 1 ? (
        <div className="hero-controls">
          <button type="button" className="hero-arrow" onClick={() => go(index - 1)} data-testid="hero-prev">
            <Icon name="prev" />
            <span className="sr-only">Anterior</span>
          </button>
          <div className="hero-dots">
            {slides.map((slide, slideIndex) => (
              <button
                key={slide.id}
                type="button"
                className="hero-dot"
                aria-current={slideIndex === index}
                aria-label={`Ir a la diapositiva ${slideIndex + 1}`}
                onClick={() => go(slideIndex)}
              />
            ))}
          </div>
          <button type="button" className="hero-arrow" onClick={() => go(index + 1)} data-testid="hero-next">
            <Icon name="next" />
            <span className="sr-only">Siguiente</span>
          </button>
          {reducedMotion ? null : (
            <button
              type="button"
              className="hero-arrow"
              onClick={() => setUserPaused((paused) => !paused)}
              data-testid="hero-pause"
            >
              <Icon name={userPaused ? 'play' : 'pause'} />
              <span className="sr-only">{userPaused ? 'Reanudar carrusel' : 'Pausar carrusel'}</span>
            </button>
          )}
        </div>
      ) : null}
    </section>
  )
}

function Slide({ slide, position, total, active }: { slide: HeroSlide; position: number; total: number; active: boolean }) {
  const Heading = position === 0 ? 'h1' : 'h2'
  return (
    <div
      className={active ? 'hero-slide is-active' : 'hero-slide'}
      role="group"
      aria-roledescription="diapositiva"
      aria-label={`${position + 1} de ${total}`}
      aria-hidden={!active}
      inert={!active}
      data-testid="hero-slide"
      data-active={active}
    >
      {slide.image ? (
        <img
          className="hero-img"
          src={slide.image}
          alt={slide.imageAlt}
          style={{ objectPosition: slide.imagePosition }}
          fetchPriority={position === 0 ? 'high' : 'low'}
          loading={position === 0 ? 'eager' : 'lazy'}
          decoding="async"
        />
      ) : (
        <div className="hero-brandpanel" aria-hidden="true">
          <BrandLockup tone="dark" size="xl" />
        </div>
      )}
      <div className="hero-shade" aria-hidden="true" />
      <div className="wrap hero-copy">
        <p className="kicker">{slide.kicker}</p>
        <Heading className="hero-title">{slide.title}</Heading>
        <p className="hero-text">{slide.text}</p>
        <div className="cta-row">
          <SlideButton action={slide.action} primary />
          {slide.secondary ? <SlideButton action={slide.secondary} primary={false} /> : null}
        </div>
      </div>
    </div>
  )
}

function SlideButton({ action, primary }: { action: SlideAction; primary: boolean }) {
  const { state } = useStore()
  const className = primary ? 'btn btn-cta' : 'btn btn-ghost'
  if (action.kind === 'link') return <Link to={action.to} className={className}>{action.label}</Link>
  return (
    <a className={className} href={whatsappUrl(state.demoBranding.whatsappPhone, WHATSAPP_GREETING)} target="_blank" rel="noreferrer">
      {action.label}
    </a>
  )
}
