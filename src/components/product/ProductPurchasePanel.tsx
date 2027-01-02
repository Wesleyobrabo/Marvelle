'use client'

import { ArrowLeft, Minus, Plus } from 'lucide-react'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { useCart } from '@/components/cart/CartProvider'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { useCookieConsent } from '@/components/legal/CookieConsent'
import { WishlistButton } from '@/components/product/WishlistButton'
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { AnimatedBackground } from '@/components/ui/animated-background'
import { buttonClasses } from '@/components/ui/button'
import { formatMoney, moneyFromAmount } from '@/lib/format'
import { withLocalePath } from '@/lib/i18n/config'
import type { Product } from '@/lib/shopify/types'
import { cn } from '@/lib/utils'

const MIN_QUANTITY = 1
const MAX_QUANTITY = 10

export function ProductPurchasePanel({
  product,
  freeShippingThreshold,
  backHref = '/collection/all',
  selectedVariantId: controlledVariantId,
  onVariantChange,
}: {
  product: Product
  freeShippingThreshold: number
  backHref?: string
  selectedVariantId?: string | null
  onVariantChange?: (variantId: string) => void
}) {
  const { addItem, addingVariantId } = useCart()
  const { locale, dict } = useLocale()
  const { isBannerOpen } = useCookieConsent()
  const t = dict.product

  const initialVariant =
    product.variants.find((variant) => variant.availableForSale) ?? product.variants[0]
  const [internalVariantId, setInternalVariantId] = useState<string | null>(
    () => initialVariant?.id ?? null,
  )
  const [quantity, setQuantity] = useState(MIN_QUANTITY)

  const selectedVariantId =
    controlledVariantId !== undefined ? controlledVariantId : internalVariantId

  const setSelectedVariantId = (variantId: string) => {
    if (controlledVariantId === undefined) {
      setInternalVariantId(variantId)
    }
    onVariantChange?.(variantId)
  }

  const visibleOptions = useMemo(
    () => product.options.filter((option) => option.values.length > 1),
    [product.options],
  )
  const quickOption = visibleOptions[0] ?? null

  const selectedVariant = useMemo(
    () =>
      product.variants.find((variant) => variant.id === selectedVariantId) ??
      initialVariant,
    [product.variants, selectedVariantId, initialVariant],
  )

  const selectedOptions = useMemo(() => {
    const map: Record<string, string> = {}
    selectedVariant?.selectedOptions.forEach((option) => {
      map[option.name] = option.value
    })
    return map
  }, [selectedVariant])

  const paragraphs = useMemo(
    () =>
      product.description
        .split(/\n{2,}/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean),
    [product.description],
  )
  const lead = paragraphs[0] ?? ''

  const price = selectedVariant?.price ?? product.priceRange.minVariantPrice
  const compareAtPrice = selectedVariant?.compareAtPrice ?? null
  const hasDiscount =
    compareAtPrice !== null && Number(compareAtPrice.amount) > Number(price.amount)
  const currency = price.currencyCode
  const thresholdMoney = moneyFromAmount(freeShippingThreshold, currency)
  const totalPrice =
    quantity > 1 ? moneyFromAmount(Number(price.amount) * quantity, currency) : price

  const isOptionValueAvailable = (optionName: string, value: string) =>
    product.variants.some(
      (variant) =>
        variant.availableForSale &&
        variant.selectedOptions.some(
          (option) => option.name === optionName && option.value === value,
        ),
    )

  const selectOption = (optionName: string, value: string) => {
    if (!isOptionValueAvailable(optionName, value)) return
    const exactMatch = product.variants.find(
      (variant) =>
        variant.availableForSale &&
        variant.selectedOptions.every((option) =>
          option.name === optionName
            ? option.value === value
            : selectedOptions[option.name] === option.value,
        ),
    )
    if (exactMatch) {
      setSelectedVariantId(exactMatch.id)
      return
    }

    const fallback = product.variants.find(
      (variant) =>
        variant.availableForSale &&
        variant.selectedOptions.some(
          (option) => option.name === optionName && option.value === value,
        ),
    )
    if (fallback) setSelectedVariantId(fallback.id)
  }

  const isAdding = Boolean(selectedVariant && addingVariantId === selectedVariant.id)
  const soldOut = !selectedVariant?.availableForSale
  const canAdd = Boolean(selectedVariant?.availableForSale) && !isAdding

  const handleAdd = () => {
    if (selectedVariant?.availableForSale) void addItem(selectedVariant.id, quantity)
  }

  const addLabel = isAdding ? t.adding : soldOut ? t.soldOut : t.addToBag
  const formattedThreshold = formatMoney(thresholdMoney, locale)

  return (
    <>
      <div className="flex flex-col gap-6 lg:gap-7 lg:rounded-[30px] lg:bg-[#ffffff] lg:p-7 lg:shadow-[15px_15px_30px_rgba(0,0,0,0.16),-15px_-15px_30px_#ffffff]">
        <div className="flex flex-col gap-4">
          <p className="eyebrow flex items-center gap-2 text-muted-foreground">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-foreground" />
            {product.productType}
          </p>
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-balance text-3xl font-medium tracking-tight lg:text-4xl">
              {product.title}
            </h1>
            <WishlistButton
              productHandle={product.handle}
              productTitle={product.title}
              className="mv-soft-raised-sm size-11 shrink-0"
            />
          </div>
          <div className="flex items-baseline gap-3">
            <p className="text-lg font-medium tabular-nums">{formatMoney(price, locale)}</p>
            {hasDiscount && compareAtPrice && (
              <p className="text-sm text-muted-foreground line-through tabular-nums">
                {formatMoney(compareAtPrice, locale)}
              </p>
            )}
          </div>
          {lead && (
            <p className="max-w-[52ch] text-pretty text-sm leading-relaxed text-muted-foreground lg:text-[15px]">
              {lead}
            </p>
          )}
        </div>

        {visibleOptions.length > 0 && (
          <div className="flex flex-col gap-5">
            {visibleOptions.map((option, index) => (
              <div
                key={option.id}
                role="group"
                aria-labelledby={`product-option-${index}`}
                className="flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-4">
                  <p id={`product-option-${index}`} className="eyebrow">
                    {option.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {selectedOptions[option.name]}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <AnimatedBackground
                    value={selectedOptions[option.name]}
                    onValueChange={(value) => {
                      if (value) selectOption(option.name, value)
                    }}
                    className="rounded-full bg-foreground"
                    transition={{
                      type: 'spring',
                      bounce: 0.15,
                      duration: 0.3,
                    }}
                  >
                    {option.values.map((value) => {
                      const selected = selectedOptions[option.name] === value
                      const available = isOptionValueAvailable(option.name, value)
                      return (
                        <button
                          key={value}
                          type="button"
                          data-id={value}
                          disabled={!available}
                          aria-pressed={selected}
                          className={cn(
                            'mv-no-select h-11 min-w-11 shrink-0 whitespace-nowrap rounded-full px-4 text-[11px] font-semibold uppercase tracking-[0.08em] transition-all duration-150 ease-editorial',
                            selected ? 'mv-btn-3d-dark' : 'mv-btn-3d-light',
                            !available &&
                              'cursor-not-allowed opacity-40 line-through',
                          )}
                        >
                          {value}
                        </button>
                      )
                    })}
                  </AnimatedBackground>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            <span className="eyebrow text-muted-foreground">{t.quantityLabel}</span>
            <div
              role="group"
              aria-label={dict.cart.quantityAria(product.title)}
              className="mv-soft-inset inline-flex items-center gap-1 rounded-full p-1"
            >
              <button
                type="button"
                onClick={() => setQuantity((current) => Math.max(MIN_QUANTITY, current - 1))}
                disabled={soldOut || quantity <= MIN_QUANTITY}
                aria-label={dict.cart.decreaseQty}
                className="mv-soft-raised-sm mv-no-select flex size-11 items-center justify-center rounded-full text-foreground transition-transform duration-150 ease-editorial active:scale-95 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Minus aria-hidden="true" className="size-3.5" strokeWidth={1.6} />
              </button>
              <span
                aria-live="polite"
                className="flex h-11 w-9 items-center justify-center text-xs font-semibold tabular-nums text-foreground"
              >
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((current) => Math.min(MAX_QUANTITY, current + 1))}
                disabled={soldOut || quantity >= MAX_QUANTITY}
                aria-label={dict.cart.increaseQty}
                className="mv-soft-raised-sm mv-no-select flex size-11 items-center justify-center rounded-full text-foreground transition-transform duration-150 ease-editorial active:scale-95 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Plus aria-hidden="true" className="size-3.5" strokeWidth={1.6} />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={!canAdd}
            className={buttonClasses({
              className:
                'mv-no-select inline-flex h-12 w-full rounded-full shadow-[0_6px_18px_rgba(0,0,0,0.18)] active:scale-[0.985]',
            })}
          >
            <span className="lg:hidden">
              {soldOut
                ? t.soldOut
                : isAdding
                  ? t.adding
                  : t.addWithPrice(formatMoney(totalPrice, locale))}
            </span>
            <span className="hidden lg:inline">{addLabel}</span>
          </button>
          <ul className="grid grid-cols-1 gap-1.5 pt-0.5 sm:grid-cols-2 sm:gap-2">
            <li className="flex items-center gap-2 text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
              <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-[#ffb300]" />
              <span>{t.freeShippingAbove(formattedThreshold)}</span>
            </li>
            <li className="flex items-center gap-2 text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
              <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-[#ffb300]" />
              <span>
                {locale === 'en'
                  ? '2 free samples · 30-day returns'
                  : '2 amostras grátis · Devoluções 30 dias'}
              </span>
            </li>
          </ul>
        </div>

        <Accordion multiple defaultValue={['details']} className="border-t border-black/[0.08]">
          <AccordionItem value="details">
            <AccordionTrigger className="min-h-[52px] py-3.5">
              <span className="eyebrow text-foreground">{t.details}</span>
            </AccordionTrigger>
            <AccordionPanel className="pb-5">
              <div className="flex flex-col gap-3 text-sm leading-relaxed text-muted-foreground">
                {paragraphs.map((paragraph) => (
                  <p key={paragraph} className="text-pretty">
                    {paragraph}
                  </p>
                ))}
              </div>
            </AccordionPanel>
          </AccordionItem>

          <AccordionItem value="shipping">
            <AccordionTrigger className="min-h-[52px] py-3.5">
              <span className="eyebrow text-foreground">{t.shipping}</span>
            </AccordionTrigger>
            <AccordionPanel className="pb-5">
              <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
                {t.shippingCopy(formattedThreshold)}
              </p>
            </AccordionPanel>
          </AccordionItem>

          <AccordionItem value="returns">
            <AccordionTrigger className="min-h-[52px] py-3.5">
              <span className="eyebrow text-foreground">{t.returns}</span>
            </AccordionTrigger>
            <AccordionPanel className="pb-5">
              <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
                {t.returnsCopy}
              </p>
            </AccordionPanel>
          </AccordionItem>
        </Accordion>
      </div>

      {/* Floating 3D purchase dock — sits cleanly above the DESLIZE handle and retracts while the cookie banner is open */}
      <div
        aria-hidden={isBannerOpen || undefined}
        inert={isBannerOpen || undefined}
        className={cn(
          'mv-soft-dock mv-no-select fixed inset-x-3 bottom-[calc(110px+env(safe-area-inset-bottom))] z-30 rounded-[26px] p-2 transition-all duration-300 ease-editorial lg:hidden',
          isBannerOpen
            ? 'pointer-events-none translate-y-6 opacity-0'
            : 'translate-y-0 opacity-100',
        )}
      >
        <div className="flex items-center gap-2">
          <Link
            href={withLocalePath(backHref, locale)}
            aria-label={dict.common.back}
            className="mv-btn-3d-light mv-no-select flex size-11 shrink-0 items-center justify-center rounded-full"
          >
            <ArrowLeft aria-hidden="true" className="size-4" strokeWidth={1.6} />
          </Link>

          {quickOption && (
            <div
              role="group"
              aria-label={t.quickSelectAria(quickOption.name)}
              className="no-scrollbar flex min-w-0 flex-1 gap-2 overflow-x-auto px-0.5 py-1"
            >
              {quickOption.values.map((value) => {
                const selected = selectedOptions[quickOption.name] === value
                const available = isOptionValueAvailable(quickOption.name, value)
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => selectOption(quickOption.name, value)}
                    disabled={!available}
                    aria-pressed={selected}
                    className={cn(
                      'mv-no-select h-11 shrink-0 whitespace-nowrap rounded-full px-3.5 text-[10px] font-semibold uppercase tracking-[0.08em]',
                      selected ? 'mv-btn-3d-dark' : 'mv-btn-3d-light',
                      !available && 'cursor-not-allowed opacity-35 line-through',
                    )}
                  >
                    {value}
                  </button>
                )
              })}
            </div>
          )}

          <button
            type="button"
            onClick={handleAdd}
            disabled={!canAdd}
            className={cn(
              'mv-btn-3d-dark mv-no-select inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-full px-4 text-[11px] font-semibold uppercase tracking-[0.09em] disabled:cursor-not-allowed disabled:opacity-45',
              quickOption ? 'min-w-[132px]' : 'flex-1',
            )}
          >
            {soldOut
              ? t.soldOut
              : isAdding
                ? t.adding
                : t.addWithPrice(formatMoney(totalPrice, locale))}
          </button>
        </div>
      </div>
    </>
  )
}
