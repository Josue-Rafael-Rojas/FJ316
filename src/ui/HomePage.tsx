import { useEffect } from 'react'
import { HERO_SLIDES, PAGE_TITLE_SUFFIX } from '../domain/siteContent.ts'
import { AboutSection } from './AboutSection.tsx'
import { CatalogSection } from './CatalogSection.tsx'
import { CategoryGrid } from './CategoryGrid.tsx'
import { ClosingCta } from './ClosingCta.tsx'
import { HeroCarousel } from './HeroCarousel.tsx'
import { HowToBuySection } from './HowToBuySection.tsx'
import { VehicleSection } from './VehicleSection.tsx'

export function HomePage() {
  useEffect(() => {
    document.title = PAGE_TITLE_SUFFIX
  }, [])

  return (
    <>
      <HeroCarousel slides={HERO_SLIDES} />
      <AboutSection />
      <CategoryGrid />
      <VehicleSection />
      <CatalogSection />
      <HowToBuySection />
      <ClosingCta />
    </>
  )
}
