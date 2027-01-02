'use client'

import Link from 'next/link'
import { useState } from 'react'
import { CartLineItem } from '@/components/cart/CartLineItem'
import { CartNifInput } from '@/components/cart/CartNifInput'
import { useCart } from '@/components/cart/CartProvider'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { buttonClasses } from '@/components/ui/button'
import { MarvelleLoader } from '@/components/ui/marvelle-loader'
import { SoftCard } from '@/components/ui/soft-card'
import { formatMoney, moneyFromAmount, toAmount } from '@/lib/format'
import { localizeOptionValue } from '@/lib/i18n/catalog-pt'
import { withLocalePath } from '@/lib/i18n/config'

const MAX_QUANTITY = 10
const FLAT_SHIPPING = 8

type PageMode = 'bag' | 'checkout' | 'confirmed'

export function CartPageView() {
  const {
    cart,
    isCartLoading,
    itemCount,
    updateItem,
    removeItem,
    clearCart,
    pendingLineIds,
    freeShippingThreshold,
    error,
    clearError,
  } = useCart()
  const { locale, dict } = useLocale()
  const t = dict.cart

  const [mode, setMode] = useState<PageMode>('bag')
  const [orderId, setOrderId] = useState<string | null>(null)
  const [isPlacingOrder, setIsPlacingOrder] = useState(false)

  const currency = cart?.cost.subtotalAmount.currencyCode ?? 'EUR'
  const subtotal = cart ? toAmount(cart.cost.subtotalAmount) : 0
  const remaining = Math.max(0, freeShippingThreshold - subtotal)
  const progress =
    freeShippingThreshold > 0 ? Math.min(100, (subtotal / freeShippingThreshold) * 100) : 100
  const estimatedShipping =
    subtotal === 0 || subtotal >= freeShippingThreshold ? 0 : FLAT_SHIPPING
  const estimatedTotal = subtotal + estimatedShipping
  const isDemoCheckout = Boolean(cart && cart.checkoutUrl === null)
  const lines = cart?.lines ?? []

  const handlePlaceOrder = async () => {
    setIsPlacingOrder(true)
    const success = await clearCart()
    setIsPlacingOrder(false)
    if (success) {
      setOrderId(`MV-${Math.floor(100000 + Math.random() * 900000)}`)
      setMode('confirmed')
    }
  }

  const heading =
    mode === 'checkout'
      ? t.checkoutTitle
      : mode === 'confirmed'
        ? t.confirmedTitle
        : t.bagTitle(itemCount)

  return (
    <div className="min-h-[70svh] w-full bg-[#ffffff]">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 pb-[calc(7.5rem+env(safe-area-inset-bottom))] pt-8 sm:px-6 lg:px-10 lg:pb-20 lg:pt-12">
        <header className="flex flex-col gap-3 border-b border-border pb-6">
          <p className="eyebrow flex items-center gap-2 text-muted-foreground">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
            Marvelle
          </p>
          <h1 className="text-balance text-3xl font-medium tracking-tight lg:text-5xl">
            {heading}
          </h1>
        </header>

        {error && (
          <div
            role="alert"
            className="mv-soft-inset flex items-center justify-between gap-4 rounded-[16px] px-4 py-3"
          >
            <p className="text-xs leading-relaxed text-foreground">{error}</p>
            <button
              type="button"
              onClick={clearError}
              className="mv-no-select h-11 shrink-0 px-2 text-[11px] font-medium uppercase tracking-[0.08em] underline underline-offset-4"
            >
              {dict.common.close}
            </button>
          </div>
        )}

        {mode === 'confirmed' ? (
          <SoftCard className="flex flex-col items-center justify-center gap-5 px-6 py-16 text-center">
            <span aria-hidden="true" className="size-2 rounded-full bg-[#ffb300]" />
            <p className="eyebrow text-muted-foreground">
              {t.demoOrderLabel} {orderId}
            </p>
            <h2 className="text-balance text-2xl font-medium tracking-tight text-foreground lg:text-3xl">
              {t.demoOrderHeading}
            </h2>
            <p className="max-w-[42ch] text-pretty text-sm leading-relaxed text-muted-foreground">
              {t.demoOrderCopy}
            </p>
            <Link
              href={withLocalePath('/collection/all', locale)}
              className={buttonClasses({ className: 'mv-no-select mt-1 h-12 rounded-full px-8' })}
            >
              {t.continueShopping}
            </Link>
          </SoftCard>
        ) : isCartLoading ? (
          <div className="flex min-h-[320px] items-center justify-center py-12">
            <MarvelleLoader size="lg" />
          </div>
        ) : lines.length === 0 ? (
          <SoftCard className="flex flex-col items-center justify-center gap-5 px-6 py-16 text-center">
            <span aria-hidden="true" className="size-2 rounded-full bg-accent" />
            <p className="eyebrow text-muted-foreground">{t.emptyHeading}</p>
            <p className="max-w-[36ch] text-pretty text-sm leading-relaxed text-muted-foreground">
              {t.emptyCopy(formatMoney(moneyFromAmount(freeShippingThreshold, currency), locale))}
            </p>
            <Link
              href={withLocalePath('/collection/all', locale)}
              className={buttonClasses({ className: 'mv-no-select mt-1 h-12 rounded-full px-8' })}
            >
              {t.exploreCollection}
            </Link>
          </SoftCard>
        ) : mode === 'checkout' ? (
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="flex flex-col gap-4 lg:col-span-8">
              <SoftCard className="p-6">
                <p className="eyebrow text-foreground">{t.demoCheckoutTitle}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {t.demoCheckoutCopy}
                </p>
              </SoftCard>

              <SoftCard className="px-6 py-2">
                <ul className="flex flex-col">
                  {lines.map((line) => (
                    <li
                      key={line.id}
                      className="flex justify-between gap-4 border-b border-black/[0.08] py-4 last:border-b-0"
                    >
                      <span className="flex min-w-0 flex-col gap-1">
                        <span className="eyebrow truncate text-foreground">
                          {line.merchandise.product.title}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {line.quantity} ×{' '}
                          {line.merchandise.selectedOptions
                            .map((option) => localizeOptionValue(option.value, locale))
                            .join(' · ')}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs font-medium tabular-nums text-foreground">
                        {formatMoney(line.cost.totalAmount, locale)}
                      </span>
                    </li>
                  ))}
                </ul>
              </SoftCard>
            </div>

            <SoftCard className="flex flex-col gap-5 p-6 lg:sticky lg:top-24 lg:col-span-4">
              <dl className="flex flex-col gap-3 text-xs">
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">{t.subtotal}</dt>
                  <dd className="tabular-nums text-foreground">
                    {formatMoney(moneyFromAmount(subtotal, currency), locale)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">{t.estimatedShipping}</dt>
                  <dd className="tabular-nums text-foreground">
                    {estimatedShipping === 0
                      ? t.free
                      : formatMoney(moneyFromAmount(estimatedShipping, currency), locale)}
                  </dd>
                </div>
                <div className="flex items-center justify-between border-t border-border pt-3">
                  <dt className="eyebrow text-foreground">{t.total}</dt>
                  <dd className="text-base font-medium tabular-nums text-foreground">
                    {formatMoney(moneyFromAmount(estimatedTotal, currency), locale)}
                  </dd>
                </div>
              </dl>

              <div className="grid grid-cols-[auto_1fr] gap-3">
                <button
                  type="button"
                  onClick={() => setMode('bag')}
                  disabled={isPlacingOrder}
                  className="mv-btn-3d-light mv-no-select inline-flex h-12 items-center justify-center rounded-full px-5 text-[11px] font-semibold uppercase tracking-[0.09em] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {dict.common.back}
                </button>
                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  disabled={isPlacingOrder || lines.length === 0}
                  className={buttonClasses({ className: 'mv-no-select h-12 w-full rounded-full' })}
                >
                  {isPlacingOrder ? t.placingOrder : t.placeOrder}
                </button>
              </div>
            </SoftCard>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <ul className="flex flex-col gap-3 lg:col-span-8">
              {lines.map((line) => (
                <CartLineItem
                  key={line.id}
                  line={line}
                  isPending={pendingLineIds.includes(line.id)}
                  maxQuantity={MAX_QUANTITY}
                  onUpdateQuantity={updateItem}
                  onRemove={removeItem}
                  onNavigate={() => {}}
                />
              ))}
            </ul>

            <SoftCard className="flex flex-col gap-5 p-6 lg:sticky lg:top-24 lg:col-span-4">
              <div className="flex flex-col gap-2">
                <p className="text-xs text-muted-foreground">
                  {remaining > 0 ? (
                    <>
                      {t.addForFreeShippingPrefix}{' '}
                      <span className="font-medium tabular-nums text-foreground">
                        {formatMoney(moneyFromAmount(remaining, currency), locale)}
                      </span>{' '}
                      {t.addForFreeShippingSuffix}
                    </>
                  ) : (
                    t.freeShippingUnlocked
                  )}
                </p>
                <div
                  role="progressbar"
                  aria-label={t.freeShippingProgressAria}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(progress)}
                  className="mv-soft-inset h-2.5 w-full overflow-hidden rounded-full p-[1px]"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#ffb300] via-[#ffc533] to-[#ffd55c] shadow-[0_1px_6px_rgba(255,179,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.65)] transition-[width] duration-300 ease-editorial"
                    style={{ width: `${Math.max(progress, subtotal > 0 ? 6 : 0)}%` }}
                  />
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <CartNifInput />
              </div>

              <div className="flex items-center justify-between border-t border-border pt-4">
                <span className="eyebrow">{t.subtotal}</span>
                <span className="text-base font-medium tabular-nums">
                  {formatMoney(cart?.cost.subtotalAmount ?? moneyFromAmount(0, currency), locale)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{t.shippingTaxNote}</p>

              {isDemoCheckout ? (
                <button
                  type="button"
                  onClick={() => setMode('checkout')}
                  className={buttonClasses({ className: 'mv-no-select h-12 w-full rounded-full' })}
                >
                  {t.checkoutTitle}
                </button>
              ) : cart?.checkoutUrl ? (
                <a
                  href={cart.checkoutUrl}
                  onClick={(event) => {
                    if (window.self !== window.top && cart.checkoutUrl) {
                      event.preventDefault()
                      window.open(cart.checkoutUrl, '_blank', 'noopener,noreferrer')
                    }
                  }}
                  className={buttonClasses({ className: 'mv-no-select h-12 w-full rounded-full' })}
                >
                  {t.checkoutTitle}
                </a>
              ) : (
                <Link
                  href={withLocalePath('/collection/all', locale)}
                  className={buttonClasses({ className: 'mv-no-select h-12 w-full rounded-full' })}
                >
                  {t.continueShopping}
                </Link>
              )}
            </SoftCard>
          </div>
        )}
      </div>
    </div>
  )
}
