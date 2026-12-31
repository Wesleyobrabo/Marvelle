import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config'
import type { HomeSection } from '@/lib/sanity/types'
import { EditorialSplitSection } from './EditorialSplitSection'
import { HeroSection } from './HeroSection'
import { ProductGridSection } from './ProductGridSection'

/** Modular page builder: maps Sanity `homePage.sections[]` to storefront sections. */
export function HomeSections({
  sections,
  locale = DEFAULT_LOCALE,
}: {
  sections: HomeSection[]
  locale?: Locale
}) {
  return (
    <>
      {sections.map((section) => {
        switch (section._type) {
          case 'heroSection':
            return <HeroSection key={section._key} section={section} />
          case 'productGridSection':
            return <ProductGridSection key={section._key} section={section} locale={locale} />
          case 'editorialSplitSection':
            return <EditorialSplitSection key={section._key} section={section} locale={locale} />
          default:
            return null
        }
      })}
    </>
  )
}
