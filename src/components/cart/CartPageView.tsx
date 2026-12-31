'use client'

import Link from 'next/link'
import { CartLineItem } from '@/components/cart/CartLineItem'
import { useCart } from '@/components/cart/CartProvider'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { buttonClasses } from '@/components/ui/button'
import { MarvelleLoader } from '@/components/ui/marvelle-loader'
import { SoftCard } from '@/components/ui/soft-card'
import { formatMoney, moneyFromAmount, toAmount } from '@/lib/format'

const MAX_QUANTITY = 10

export function CartPageView() {
  const {
    cart,
    isCartLoading,
    itemCount,
    updateItem,
    removeItem,
    pendingLineIds,
    freeShippingThreshold,
  } = useCart()
  const { locale, dict } = useLocale()
  const t = dict.cart

  const currency = cart?.cost.subtotalAmount.currencyCode ?? 'EUR'
  const subtotal = cart ? toAmount(cart.cost.subtotalAmount) : 0
  const remaining = Math.max(0, freeShippingThreshold - subtotal)
  const progress =
    freeShippingThreshold > 0 ? Math.min(100, (subtotal / freeShippingThreshold) * 100) : 100
  const lines = cart?.lines ?? []

  return (
    <div className="min-h-[70svh] w-full bg-[#ffffff]">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 pb-20 pt-8 sm:px-6 lg:px-10 lg:pt-12">
        <header className="flex flex-col gap-3 border-b border-border pb-6">
          <p className="eyebrow flex items-center gap-2 text-muted-foreground">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-bronze" />
            Marvelle
          </p>
          <h1 className="text-balance text-3xl font-medium tracking-tight lg:text-5xl">
            {t.bagTitle(itemCount)}
          </h1>
        </header>

        {isCartLoading ? (
          <div className="flex min-h-[320px] items-center justify-center py-12">
            <MarvelleLoader size="lg" />
          </div>
        ) : lines.length === 0 ? (
          <SoftCard className="flex flex-col items-center justify-center gap-5 px-6 py-16 text-center">
            <span aria-hidden="true" className="size-2 rounded-full bg-bronze" />
            <p className="eyebrow text-muted-foreground">{t.emptyHeading}</p>
            <p className="max-w-[36ch] text-pretty text-sm leading-relaxed text-muted-foreground">
              {t.emptyCopy(formatMoney(moneyFromAmount(freeShippingThreshold, currency), locale))}
            </p>
            <Link
              href="/collection/all"
              className={buttonClasses({ className: 'mt-1 h-12 rounded-full px-8' })}
            >
              {t.exploreCollection}
            </Link>
          </SoftCard>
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
                <div className="mv-soft-inset h-2.5 w-full overflow-hidden rounded-full p-[1px]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#ffb300] via-[#ffc533] to-[#ffd55c] shadow-[0_1px_6px_rgba(255,179,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.65)] transition-[width] duration-300 ease-editorial"
                    style={{ width: `${Math.max(progress, subtotal > 0 ? 6 : 0)}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-4">
                <span className="eyebrow">{t.subtotal}</span>
                <span className="text-base font-medium tabular-nums">
                  {formatMoney(cart?.cost.subtotalAmount ?? moneyFromAmount(0, currency), locale)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{t.shippingTaxNote}</p>

              {cart?.checkoutUrl ? (
                <a
                  href={cart.checkoutUrl}
                  className={buttonClasses({ className: 'h-12 w-full rounded-full' })}
                >
                  {t.checkoutTitle}
                </a>
              ) : (
                <Link
                  href="/collection/all"
                  className={buttonClasses({ className: 'h-12 w-full rounded-full' })}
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
