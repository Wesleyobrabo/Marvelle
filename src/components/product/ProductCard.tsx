'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCart } from '@/components/cart/CartProvider'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { WishlistButton } from '@/components/product/WishlistButton'
import { SoftCard } from '@/components/ui/soft-card'
import { formatMoney } from '@/lib/format'
import { withLocalePath } from '@/lib/i18n/config'
import type { Product } from '@/lib/shopify/types'
import { cn } from '@/lib/utils'

const quickAddBaseClass =
  'items-center justify-center rounded-full text-[10px] font-medium uppercase tracking-[0.1em] transition-all duration-150 ease-editorial disabled:cursor-not-allowed disabled:opacity-40'

/** Reserve the "New" badge exclusively for flagship launches so highlights stay meaningful. */
const FEATURED_NEW_HANDLES = new Set(['hydra-veil-serum', 'nuit-repair-cream'])

export function ProductCard({
  product,
  priority = false,
}: {
  product: Product
  priority?: boolean
}) {
  const { addItem, addingVariantId } = useCart()
  const { locale, dict } = useLocale()
  const t = dict.product

  const primaryImage = product.featuredImage ?? product.images[0] ?? null
  const secondaryImage = product.images[1] ?? null
  const quickAddVariant = product.variants.find((variant) => variant.availableForSale) ?? null
  const isNew = product.tags.includes('new') && FEATURED_NEW_HANDLES.has(product.handle)
  const isBestSeller = !isNew && product.tags.includes('best-sellers')
  const soldOut = !product.availableForSale
  const isAdding = quickAddVariant ? addingVariantId === quickAddVariant.id : false
  const priceVaries =
    product.priceRange.minVariantPrice.amount !== product.priceRange.maxVariantPrice.amount
  const href = withLocalePath(`/product/${product.handle}`, locale)

  const handleQuickAdd = () => {
    if (quickAddVariant) {
      void addItem(quickAddVariant.id, 1, {
        openDrawer: false,
        label: product.title,
      })
    }
  }

  return (
    <SoftCard
      as="article"
      interactive
      className="group flex h-full flex-col overflow-hidden p-2.5 sm:p-3"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[18px] bg-[#ffffff] sm:rounded-[20px]">
        <Link href={href} tabIndex={-1} aria-hidden="true" className="mv-no-select absolute inset-0 block">
          {primaryImage && (
            <Image
              src={primaryImage.url}
              alt=""
              fill
              priority={priority}
              sizes="(min-width: 1024px) 25vw, 50vw"
              className={cn(
                'object-cover transition-opacity duration-200 ease-editorial',
                secondaryImage && 'lg:group-hover:opacity-0',
              )}
            />
          )}
          {secondaryImage && (
            <Image
              src={secondaryImage.url}
              alt=""
              fill
              sizes="(min-width: 1024px) 25vw, 50vw"
              className="hidden object-cover opacity-0 transition-opacity duration-200 ease-editorial lg:block lg:group-hover:opacity-100"
            />
          )}
        </Link>

        {isNew && !soldOut && (
          <span className="pointer-events-none absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-full bg-[#ffb300] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#000000] shadow-sm">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-[#000000]" />
            {t.newBadge}
          </span>
        )}

        {isBestSeller && !soldOut && (
          <span className="pointer-events-none absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-full bg-[#000000] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#ffffff] shadow-sm">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ffb300]" />
            {locale === 'en' ? 'Best seller' : 'Mais vendido'}
          </span>
        )}

        <WishlistButton
          handle={product.handle}
          productTitle={product.title}
          className="absolute right-2 top-2 z-10 size-9 sm:size-10"
        />
      </div>

      <div className="mt-2.5 flex flex-1 flex-col px-1">
        <Link
          href={href}
          className="mv-no-select line-clamp-2 text-[11px] font-medium uppercase leading-snug tracking-[0.07em] text-foreground transition-colors duration-150 hover:text-foreground/65"
        >
          {product.title}
        </Link>
        <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
          <p
            className={cn(
              'text-[13px] font-semibold tabular-nums',
              soldOut ? 'text-muted-foreground' : 'text-foreground',
            )}
          >
            {soldOut
              ? t.soldOut
              : `${priceVaries ? t.fromPrice : ''}${formatMoney(product.priceRange.minVariantPrice, locale)}`}
          </p>
          {product.variants.length > 1 && !soldOut && (
            <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
              {locale === 'en'
                ? `${product.variants.length} options`
                : `${product.variants.length} opções`}
            </span>
          )}
        </div>
      </div>

      {/* Single accessible quick-add button (no DOM duplication) */}
      <button
        type="button"
        onClick={handleQuickAdd}
        disabled={soldOut || isAdding}
        aria-label={t.quickAddAria(product.title, soldOut)}
        className={cn(
          quickAddBaseClass,
          'mv-btn-3d-light mv-no-select mt-3 flex h-11 w-full border-black/12 bg-[#ffffff] text-foreground hover:border-[#000000] hover:bg-[#000000] hover:text-[#ffffff]',
        )}
      >
        {soldOut ? t.soldOut : isAdding ? t.adding : t.quickAdd}
      </button>
    </SoftCard>
  )
}
