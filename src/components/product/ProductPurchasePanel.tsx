'use client'

import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { useCart } from '@/components/cart/CartProvider'
import { useLocale } from '@/components/i18n/LocaleProvider'
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { AnimatedBackground } from '@/components/ui/animated-background'
import { buttonClasses } from '@/components/ui/button'
import { formatMoney, moneyFromAmount } from '@/lib/format'
import type { Product, ProductVariant } from '@/lib/shopify/types'
import { cn } from '@/lib/utils'

const SHIPPING_COPY =
  'Complimentary shipping on all orders over {threshold}. Orders leave our Porto studio within 1–2 business days and arrive in 2–4 business days across Portugal and the EU. Every order includes two complimentary samples.'

const RETURNS_COPY =
  'If a formula is not right for you, request a return within 30 days of delivery provided the product is at least 50% full. Email care@marvelle.com and our client care team will arrange a prepaid return label.'

function selectionFromVariant(variant: ProductVariant | undefined): Record<string, string> {
  const selection: Record<string, string> = {}
  variant?.selectedOptions.forEach((option) => {
    selection[option.name] = option.value
  })
  return selection
}

export function ProductPurchasePanel({
  product,
  freeShippingThreshold,
  backHref = '/collection/all',
}: {
  product: Product
  freeShippingThreshold: number
  backHref?: string
}) {
  const { addItem, addingVariantId } = useCart()
  const { locale, dict } = useLocale()
  const t = dict.product

  const initialVariant =
    product.variants.find((variant) => variant.availableForSale) ?? product.variants[0]
  const [selection, setSelection] = useState<Record<string, string>>(() =>
    selectionFromVariant(initialVariant),
  )

  const visibleOptions = useMemo(
    () => product.options.filter((option) => option.values.length > 1),
    [product.options],
  )
  const quickOption = visibleOptions[0] ?? null

  const selectedVariant = useMemo(
    () =>
      product.variants.find((variant) =>
        variant.selectedOptions.every((option) => selection[option.name] === option.value),
      ) ?? initialVariant,
    [product.variants, selection, initialVariant],
  )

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

  const isOptionValueAvailable = (optionName: string, value: string) =>
    product.variants.some(
      (variant) =>
        variant.availableForSale &&
        variant.selectedOptions.every((option) =>
          option.name === optionName
            ? option.value === value
            : selection[option.name] === option.value,
        ),
    )

  const selectOption = (optionName: string, value: string) => {
    if (!isOptionValueAvailable(optionName, value)) return
    setSelection((current) => {
      const next = { ...current, [optionName]: value }
      const match = product.variants.find((variant) =>
        variant.selectedOptions.every((option) => next[option.name] === option.value),
      )
      if (match) return next

      const fallback = product.variants.find(
        (variant) =>
          variant.availableForSale &&
          variant.selectedOptions.some(
            (option) => option.name === optionName && option.value === value,
          ),
      )
      return fallback ? selectionFromVariant(fallback) : next
    })
  }

  const isAdding = Boolean(selectedVariant && addingVariantId === selectedVariant.id)
  const soldOut = !selectedVariant?.availableForSale
  const canAdd = Boolean(selectedVariant?.availableForSale) && !isAdding

  const handleAdd = () => {
    if (selectedVariant?.availableForSale) void addItem(selectedVariant.id)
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
          <h1 className="text-balance text-3xl font-medium tracking-tight lg:text-4xl">
            {product.title}
          </h1>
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
                    {selection[option.name]}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <AnimatedBackground
                    value={selection[option.name]}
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
                      const selected = selection[option.name] === value
                      const available = isOptionValueAvailable(option.name, value)
                      return (
                        <button
                          key={value}
                          type="button"
                          data-id={value}
                          disabled={!available}
                          aria-pressed={selected}
                          className={cn(
                            'h-11 min-w-11 shrink-0 whitespace-nowrap rounded-full px-4 text-[11px] font-semibold uppercase tracking-[0.08em] transition-all duration-150 ease-editorial',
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
          <button
            type="button"
            onClick={handleAdd}
            disabled={!canAdd}
            className={buttonClasses({
              className:
                'hidden h-12 w-full rounded-full shadow-[0_6px_18px_rgba(0,0,0,0.18)] active:scale-[0.985] lg:inline-flex',
            })}
          >
            {addLabel}
          </button>
          <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
            <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-foreground" />
            {t.freeShippingAbove(formattedThreshold)}
          </p>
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

      {/* Floating 3D purchase dock — sits cleanly above the DESLIZE handle */}
      <div className="mv-soft-dock fixed inset-x-3 bottom-[calc(110px+env(safe-area-inset-bottom))] z-30 rounded-[26px] p-2 lg:hidden">
        <div className="flex items-center gap-2">
          <Link
            href={backHref}
            aria-label={dict.common.back}
            className="mv-btn-3d-light flex size-10 shrink-0 items-center justify-center rounded-full"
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
                const selected = selection[quickOption.name] === value
                const available = isOptionValueAvailable(quickOption.name, value)
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => selectOption(quickOption.name, value)}
                    disabled={!available}
                    aria-pressed={selected}
                    className={cn(
                      'h-10 shrink-0 whitespace-nowrap rounded-full px-3 text-[10px] font-semibold uppercase tracking-[0.08em]',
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
              'mv-btn-3d-dark inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-full px-4 text-[11px] font-semibold uppercase tracking-[0.09em] disabled:cursor-not-allowed disabled:opacity-45',
              quickOption ? 'min-w-[132px]' : 'flex-1',
            )}
          >
            {soldOut ? t.soldOut : isAdding ? t.adding : t.addWithPrice(formatMoney(price, locale))}
          </button>
        </div>
      </div>
    </>
  )
}
