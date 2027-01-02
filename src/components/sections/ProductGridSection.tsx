import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { ProductGrid } from '@/components/product/ProductGrid'
import { DEFAULT_LOCALE, type Locale, withLocalePath } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import type { ProductGridSectionData } from '@/lib/sanity/types'
import { getCollectionByHandle } from '@/lib/shopify/queries'

export async function ProductGridSection({
  section,
  locale = DEFAULT_LOCALE,
}: {
  section: ProductGridSectionData
  locale?: Locale
}) {
  const dict = getDictionary(locale)
  const collection = await getCollectionByHandle(section.collectionHandle, {
    first: section.limit,
    locale,
  })
  if (!collection || collection.products.length === 0) return null

  const products = collection.products.slice(0, section.limit)
  const headingId = section.title ? `section-${section._key}` : undefined

  return (
    <section
      aria-labelledby={headingId}
      aria-label={headingId ? undefined : dict.nav.featuredProductsAria}
      className="w-full bg-[#ffffff]"
    >
      <div className="mx-auto w-full max-w-[1600px] px-4 py-10 sm:px-6 sm:py-14 lg:px-10 lg:py-20">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 lg:mb-10">
        <div className="flex max-w-[560px] flex-col gap-2">
          {section.title && (
            <h2
              id={headingId}
              className="text-balance text-2xl font-medium tracking-tight lg:text-3xl"
            >
              {section.title}
            </h2>
          )}
          {section.subtitle && (
            <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
              {section.subtitle}
            </p>
          )}
        </div>
        {section.cta && (
          <Link
            href={withLocalePath(section.cta.href, locale)}
            className="eyebrow group inline-flex h-11 items-center gap-2 text-foreground underline decoration-muted-foreground underline-offset-[6px] transition-colors duration-150 ease-editorial hover:decoration-foreground"
          >
            {section.cta.label}
            <ArrowRight
              aria-hidden="true"
              className="size-3.5 transition-transform duration-200 ease-editorial group-hover:translate-x-0.5"
              strokeWidth={1.25}
            />
          </Link>
        )}
      </div>

      <ProductGrid products={products} priorityCount={0} />
      </div>
    </section>
  )
}
