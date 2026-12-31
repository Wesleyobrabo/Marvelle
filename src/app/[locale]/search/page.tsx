import type { Metadata } from 'next'
import Link from 'next/link'
import { CollectionBrowser } from '@/components/collection/CollectionBrowser'
import { SoftCard } from '@/components/ui/soft-card'
import { isUrlLocale, urlLocaleToLocale, withLocalePath } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { resolveRouteLocale } from '@/lib/i18n/metadata'
import { getProducts, searchProducts } from '@/lib/shopify/queries'

export const dynamic = 'force-dynamic'

type SearchPageProps = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ q?: string }>
}

export async function generateMetadata({ params }: SearchPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params
  if (!isUrlLocale(rawLocale)) return {}
  const locale = urlLocaleToLocale(rawLocale)
  const dict = getDictionary(locale)
  return {
    title: dict.search.title,
    description: dict.search.description,
    robots: { index: false, follow: false },
  }
}

export default async function SearchPage({ params, searchParams }: SearchPageProps) {
  const [{ locale: rawLocale }, { q }] = await Promise.all([params, searchParams])
  const { locale } = resolveRouteLocale(rawLocale)
  const dict = getDictionary(locale)
  const t = dict.search
  const query = (q ?? '').trim()

  const products = query
    ? await searchProducts(query, 24, locale)
    : await getProducts({ first: 12, locale })

  const searchPath = withLocalePath('/search', locale)

  return (
    <div className="min-h-[70svh] w-full bg-[#ffffff]">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-8 px-4 pb-20 pt-8 sm:px-6 lg:px-10 lg:pt-12">
        <header className="flex flex-col gap-5 border-b border-border pb-8">
          <p className="eyebrow flex items-center gap-2 text-muted-foreground">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
            {t.title}
          </p>
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <h1 className="text-balance text-3xl font-medium tracking-tight lg:text-5xl">
              {query ? `“${query}”` : t.placeholder}
            </h1>
            {query && (
              <p className="text-[11px] uppercase tracking-[0.08em] text-muted-foreground tabular-nums">
                {t.resultsCount(products.length)}
              </p>
            )}
          </div>

          <form action={searchPath} method="GET" className="max-w-[560px]">
            <div className="mv-soft-inset flex items-center gap-2 rounded-full p-1.5">
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder={t.placeholder}
                aria-label={t.placeholder}
                className="h-10 min-w-0 flex-1 bg-transparent px-4 text-sm text-foreground outline-none"
              />
              <button
                type="submit"
                className="mv-btn-3d-dark mv-no-select h-10 shrink-0 rounded-full px-5 text-[11px] font-medium uppercase tracking-[0.09em]"
              >
                {t.title}
              </button>
            </div>
          </form>

          <div className="flex flex-wrap gap-2">
            {t.popularTerms.map((term) => (
              <Link
                key={term}
                href={`${searchPath}?q=${encodeURIComponent(term)}`}
                className="mv-soft-raised-sm mv-soft-press mv-no-select inline-flex h-9 items-center rounded-full px-4 text-[11px] font-medium uppercase tracking-[0.08em] text-foreground"
              >
                {term}
              </Link>
            ))}
          </div>
        </header>

        {products.length > 0 ? (
          <CollectionBrowser products={products} />
        ) : (
          <SoftCard className="flex flex-col items-center gap-4 px-6 py-16 text-center">
            <p className="text-sm text-muted-foreground">{t.noResults(query)}</p>
            <Link
              href={withLocalePath('/collection/all', locale)}
              className="mv-btn-3d-dark mv-no-select inline-flex h-11 items-center rounded-full px-6 text-[11px] font-medium uppercase tracking-[0.09em]"
            >
              {dict.common.viewAllTitle}
            </Link>
          </SoftCard>
        )}
      </div>
    </div>
  )
}
