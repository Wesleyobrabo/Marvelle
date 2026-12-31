import { ChevronRight } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ProductGallery } from '@/components/product/ProductGallery'
import { ProductGrid } from '@/components/product/ProductGrid'
import { ProductPurchasePanel } from '@/components/product/ProductPurchasePanel'
import { ProductReviews } from '@/components/product/ProductReviews'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { getLocale } from '@/lib/i18n/server'
import { getProductReviews } from '@/lib/judgeme/client'
import { getSiteSettings } from '@/lib/sanity/queries'
import { getSiteUrl } from '@/lib/site-url'
import {
  getProductByHandle,
  getProducts,
} from '@/lib/shopify/queries'

export const dynamic = 'force-dynamic'

type ProductPageProps = {
  params: Promise<{ handle: string }>
}

const PRODUCT_TYPE_COLLECTIONS: Record<string, string> = {
  skincare: 'skincare',
  rosto: 'skincare',
  hair: 'hair',
  cabelo: 'hair',
  makeup: 'makeup',
  maquilhagem: 'makeup',
  lips: 'lips',
  labios: 'lips',
}

function collectionHrefForType(productType: string): string | null {
  const slug = productType
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
  const handle = PRODUCT_TYPE_COLLECTIONS[slug]
  return handle ? `/collection/${handle}` : null
}

function summaryOf(description: string): string {
  return description.split(/\n{2,}/)[0]?.replace(/\s+/g, ' ').trim() ?? ''
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { handle } = await params
  const locale = await getLocale()
  const dict = getDictionary(locale)
  const product = await getProductByHandle(handle, locale)

  if (!product) {
    return { title: dict.product.notFoundTitle }
  }

  const summary = summaryOf(product.description)
  const siteUrl = getSiteUrl()

  return {
    title: product.title,
    description: summary,
    openGraph: {
      title: `${product.title} — Marvelle`,
      description: summary,
      type: 'website',
      ...(siteUrl && product.featuredImage
        ? {
            images: [
              {
                url: new URL(product.featuredImage.url, siteUrl).toString(),
                alt: product.featuredImage.altText || product.title,
              },
            ],
          }
        : {}),
    },
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { handle } = await params
  const locale = await getLocale()
  const dict = getDictionary(locale)
  const product = await getProductByHandle(handle, locale)

  if (!product) notFound()

  const [settings, catalog, reviewsSummary] = await Promise.all([
    getSiteSettings(locale),
    getProducts({ first: 12, locale }),
    getProductReviews({ productId: product.id, handle: product.handle }),
  ])

  const others = catalog.filter((entry) => entry.handle !== product.handle)
  const related = [
    ...others.filter((entry) => entry.productType === product.productType),
    ...others.filter((entry) => entry.productType !== product.productType),
  ].slice(0, 4)

  const categoryHref = collectionHrefForType(product.productType)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: summaryOf(product.description),
    image: product.images.map((image) => image.url),
    brand: { '@type': 'Brand', name: product.vendor || 'Marvelle' },
    ...(reviewsSummary.totalCount > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: reviewsSummary.averageRating,
            reviewCount: reviewsSummary.totalCount,
          },
        }
      : {}),
    offers: product.variants.map((variant) => ({
      '@type': 'Offer',
      sku: variant.id,
      name: variant.title,
      price: variant.price.amount,
      priceCurrency: variant.price.currencyCode,
      availability: variant.availableForSale
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      url: `/product/${product.handle}`,
    })),
  }

  return (
    <article className="bg-[#ffffff] pb-48 lg:pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <div className="mx-auto w-full max-w-[1600px] px-4 pt-3 sm:px-6 lg:px-10 lg:pt-6">
        <nav
          aria-label={dict.product.breadcrumbAria}
          className="mv-no-select mb-3 flex flex-wrap items-center gap-1.5 text-[11px] uppercase tracking-[0.08em]"
        >
          <Link
            href="/"
            draggable={false}
            className="mv-soft-raised-sm inline-flex min-h-8 items-center rounded-full border border-black/15 bg-[#ffffff] px-3 py-1 font-medium text-foreground transition-all duration-150 ease-editorial hover:border-black/45 active:scale-[0.97] active:border-[#ffb300] active:bg-[#ffb300] active:text-black"
          >
            {dict.product.home}
          </Link>
          <ChevronRight
            aria-hidden="true"
            className="size-3.5 shrink-0 text-foreground/35"
            strokeWidth={1.5}
          />
          {categoryHref ? (
            <>
              <Link
                href={categoryHref}
                draggable={false}
                className="mv-soft-raised-sm inline-flex min-h-8 items-center rounded-full border border-black/15 bg-[#ffffff] px-3 py-1 font-medium text-foreground transition-all duration-150 ease-editorial hover:border-black/45 active:scale-[0.97] active:border-[#ffb300] active:bg-[#ffb300] active:text-black"
              >
                {product.productType}
              </Link>
              <ChevronRight
                aria-hidden="true"
                className="size-3.5 shrink-0 text-foreground/35"
                strokeWidth={1.5}
              />
            </>
          ) : (
            <>
              <span className="inline-flex min-h-8 cursor-default items-center px-1 font-normal text-foreground/45">
                {product.productType}
              </span>
              <ChevronRight
                aria-hidden="true"
                className="size-3.5 shrink-0 text-foreground/35"
                strokeWidth={1.5}
              />
            </>
          )}
          <span
            aria-current="page"
            className="inline-flex min-h-8 cursor-default items-center px-1 font-normal text-foreground/45"
          >
            {product.title}
          </span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-10 xl:gap-14">
          <div className="lg:col-span-7">
            <ProductGallery images={product.images} title={product.title} />
          </div>
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-[92px]">
              <ProductPurchasePanel
                product={product}
                freeShippingThreshold={settings.freeShippingThreshold}
                backHref={categoryHref ?? '/collection/all'}
              />
            </div>
          </div>
        </div>
      </div>

      <ProductReviews
        productId={product.id}
        productHandle={product.handle}
        productTitle={product.title}
        initialSummary={reviewsSummary}
      />

      {related.length > 0 && (
        <section
          aria-labelledby="related-heading"
          className="mt-16 w-full border-t border-black/[0.06] bg-[#ffffff] lg:mt-24"
        >
          <div className="mx-auto max-w-[1600px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
            <div className="mb-8 flex items-end justify-between gap-6">
              <h2
                id="related-heading"
                className="text-balance text-2xl font-medium tracking-tight lg:text-3xl"
              >
                {dict.product.completeRitual}
              </h2>
            </div>
            <ProductGrid products={related} />
          </div>
        </section>
      )}
    </article>
  )
}
