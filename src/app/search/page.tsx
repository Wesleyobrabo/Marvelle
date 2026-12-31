import type { Metadata } from 'next'
import Link from 'next/link'
import { ProductGrid } from '@/components/product/ProductGrid'
import { SoftCard } from '@/components/ui/soft-card'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { getLocale } from '@/lib/i18n/server'
import { getProducts, searchProducts } from '@/lib/shopify/queries'

export const dynamic = 'force-dynamic'

type SearchPageProps = {
  searchParams: Promise<{ q?: string }>
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const dict = getDictionary(locale)
  return {
    title: dict.search.title,
    description: dict.search.description,
    robots: { index: false, follow: false },
  }
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const [{ q }, locale] = await Promise.all([searchParams, getLocale()])
  const dict = getDictionary(locale)
  const t = dict.search
  const query = (q ?? '').trim()

  const products = query
    ? await searchProducts(query, 24, locale)
    : await getProducts({ first: 12, locale })

  return (
    <div className="min-h-[70svh] w-full bg-[#ffffff]">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-8 px-4 pb-20 pt-8 sm:px-6 lg:px-10 lg:pt-12">
        <header className="flex flex-col gap-5 border-b border-border pb-8">
          <p className="eyebrow flex items-center gap-2 text-muted-foreground">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-bronze" />
            {t.title}
          </p>
          <h1 className="text-balance text-3xl font-medium tracking-tight lg:text-5xl">
            {query ? `“${query}”` : t.placeholder}
          </h1>

          <form action="/search" method="GET" className="max-w-[560px]">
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
                className="h-10 shrink-0 rounded-full bg-foreground px-5 text-[11px] font-medium uppercase tracking-[0.09em] text-background transition-colors hover:bg-primary-hover"
              >
                {t.title}
              </button>
            </div>
          </form>

          <div className="flex flex-wrap gap-2">
            {t.popularTerms.map((term) => (
              <Link
                key={term}
                href={`/search?q=${encodeURIComponent(term)}`}
                className="mv-soft-raised-sm mv-soft-press inline-flex h-9 items-center rounded-full px-4 text-[11px] font-medium uppercase tracking-[0.08em] text-foreground"
              >
                {term}
              </Link>
            ))}
          </div>
        </header>

        {products.length > 0 ? (
          <ProductGrid products={products} priorityCount={4} />
        ) : (
          <SoftCard className="flex flex-col items-center gap-4 px-6 py-16 text-center">
            <p className="text-sm text-muted-foreground">{t.noResults(query)}</p>
            <Link
              href="/collection/all"
              className="inline-flex h-11 items-center rounded-full bg-foreground px-6 text-[11px] font-medium uppercase tracking-[0.09em] text-background"
            >
              {dict.common.viewAllTitle}
            </Link>
          </SoftCard>
        )}
      </div>
    </div>
  )
}
