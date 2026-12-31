import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CollectionBrowser } from '@/components/collection/CollectionBrowser'
import { isUrlLocale, toOgLocale, urlLocaleToLocale, withLocalePath } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { buildLocalizedAlternates, resolveRouteLocale } from '@/lib/i18n/metadata'
import { getSiteUrl } from '@/lib/site-url'
import { getCollectionByHandle } from '@/lib/shopify/queries'

type CollectionPageProps = {
  params: Promise<{ locale: string; handle: string }>
}

export async function generateMetadata({
  params,
}: CollectionPageProps): Promise<Metadata> {
  const { locale: rawLocale, handle } = await params
  if (!isUrlLocale(rawLocale)) return {}
  const locale = urlLocaleToLocale(rawLocale)
  const dict = getDictionary(locale)
  const collection = await getCollectionByHandle(handle, { locale })

  if (!collection) {
    return { title: dict.collection.notFoundTitle }
  }

  return {
    title: collection.title,
    description: collection.description,
    alternates: buildLocalizedAlternates(`/collection/${handle}`, locale),
    openGraph: {
      title: `${collection.title} — Marvelle`,
      description: collection.description,
      locale: toOgLocale(locale),
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
    },
  }
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { locale: rawLocale, handle } = await params
  const { locale } = resolveRouteLocale(rawLocale)
  const dict = getDictionary(locale)
  const collection = await getCollectionByHandle(handle, { locale })

  if (!collection) notFound()

  const count = collection.products.length
  const canonicalSiteUrl = getSiteUrl().replace(/\/$/, '')
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: dict.product.home,
        item: `${canonicalSiteUrl}${withLocalePath('/', locale)}`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: collection.title,
        item: `${canonicalSiteUrl}${withLocalePath(`/collection/${collection.handle}`, locale)}`,
      },
    ],
  }

  return (
    <div className="bg-[#ffffff]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <div className="mx-auto w-full max-w-[1600px] px-4 pb-16 pt-7 sm:px-6 lg:px-10 lg:pb-24 lg:pt-10">
        <header className="flex flex-col gap-4 border-b border-border pb-8 lg:pb-10">
          <p className="eyebrow flex items-center gap-2 text-muted-foreground">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-foreground" />
            {dict.collection.eyebrow}
          </p>
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <h1 className="text-balance text-4xl font-medium tracking-tight lg:text-6xl">
              {collection.title}
            </h1>
            <p className="text-[11px] uppercase tracking-[0.08em] text-muted-foreground tabular-nums">
              {dict.collection.productCount(count)}
            </p>
          </div>
          {collection.description && (
            <p className="max-w-[56ch] text-pretty text-sm leading-relaxed text-muted-foreground lg:text-base">
              {collection.description}
            </p>
          )}
        </header>

        <CollectionBrowser products={collection.products} />
      </div>
    </div>
  )
}
