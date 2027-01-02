'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type TouchEvent } from 'react'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { buttonClasses } from '@/components/ui/button'
import { MarvelleLoader } from '@/components/ui/marvelle-loader'
import {
  Drawer,
  DrawerClose,
  DrawerCloseButton,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from '@/components/ui/drawer'
import { TransitionPanel } from '@/components/ui/transition-panel'
import { formatMoney, moneyFromAmount, toAmount } from '@/lib/format'
import { localizeOptionValue } from '@/lib/i18n/catalog-pt'
import { withLocalePath } from '@/lib/i18n/config'
import { cn } from '@/lib/utils'
import { CartLineItem } from './CartLineItem'
import { CartNifInput } from './CartNifInput'
import { useCart } from './CartProvider'

const MAX_QUANTITY = 10
const FLAT_SHIPPING = 8

type DrawerMode = 'bag' | 'checkout' | 'confirmed'

const modeVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? 24 : -24,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? -24 : 24,
  }),
}

function modeIndex(mode: DrawerMode): number {
  if (mode === 'bag') return 0
  if (mode === 'checkout') return 1
  return 2
}

export function CartDrawer() {
  const {
    cart,
    isCartLoading,
    itemCount,
    isOpen,
    closeCart,
    updateItem,
    removeItem,
    pendingLineIds,
    clearCart,
    freeShippingThreshold,
    error,
    clearError,
  } = useCart()

  const { locale, dict } = useLocale()
  const t = dict.cart

  const [mode, setMode] = useState<DrawerMode>('bag')
  const [direction, setDirection] = useState(1)
  const [orderId, setOrderId] = useState<string | null>(null)
  const [isPlacingOrder, setIsPlacingOrder] = useState(false)
  const [dragY, setDragY] = useState(0)
  const touchStartY = useRef<number | null>(null)

  const changeMode = (next: DrawerMode) => {
    setDirection(modeIndex(next) >= modeIndex(mode) ? 1 : -1)
    setMode(next)
  }

  useEffect(() => {
    if (!isOpen) {
      setMode('bag')
      setDirection(1)
      setOrderId(null)
      setIsPlacingOrder(false)
      setDragY(0)
      touchStartY.current = null
      clearError()
    }
  }, [isOpen, clearError])

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartY.current = event.touches[0]?.clientY ?? null
  }

  const handleTouchMove = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStartY.current === null) return
    const currentY = event.touches[0]?.clientY ?? touchStartY.current
    const deltaY = currentY - touchStartY.current
    if (deltaY > 0) {
      setDragY(Math.min(deltaY, 240))
    }
  }

  const handleTouchEnd = () => {
    if (dragY > 56) {
      closeCart()
    }
    touchStartY.current = null
    setDragY(0)
  }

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
      changeMode('confirmed')
    }
  }

  const title =
    mode === 'bag'
      ? t.bagTitle(itemCount)
      : mode === 'checkout'
        ? t.checkoutTitle
        : t.confirmedTitle

  return (
    <Drawer
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) closeCart()
        else changeMode('bag')
      }}
    >
      <DrawerContent
        layout="responsive"
        className="mv-soft-sheet"
      >
        <div
          className="flex min-h-0 flex-1 flex-col"
          style={
            dragY > 0
              ? { transform: `translateY(${dragY}px)`, transition: 'none' }
              : undefined
          }
        >
          {/* Swipeable iOS handle & header */}
          <div
            className="shrink-0 touch-none border-b border-black/[0.06] lg:touch-auto"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
          >
            <div
              aria-hidden="true"
              className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-foreground/20 lg:hidden"
            />
            <div className="flex items-center justify-between py-2.5 pl-5 pr-3 lg:py-3 lg:pl-6">
              <DrawerTitle className="eyebrow flex items-center gap-2 text-foreground">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-[#ffb300]"
                />
                {title}
              </DrawerTitle>
              <DrawerCloseButton className="size-11" />
            </div>
          </div>

          <DrawerDescription className="sr-only">
            {t.description}
          </DrawerDescription>

          {error && (
            <div
              role="alert"
              className="mv-soft-inset mx-4 mt-3 flex shrink-0 items-center justify-between gap-4 rounded-[16px] px-4 py-2.5 lg:mx-5"
            >
              <p className="text-xs leading-relaxed text-foreground">{error}</p>
              <button
                type="button"
                onClick={clearError}
                className="h-11 shrink-0 px-2 text-[11px] font-medium uppercase tracking-[0.08em] underline underline-offset-4"
              >
                {locale === 'en' ? 'Dismiss' : 'Fechar'}
              </button>
            </div>
          )}

          {/* Scrollable animated body */}
          <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain">
            <TransitionPanel
              activeIndex={modeIndex(mode)}
              custom={direction}
              variants={modeVariants}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Panel 0: Bag */}
              <div>
                {lines.length === 0 ? (
                  isCartLoading ? (
                    <div className="flex min-h-[260px] items-center justify-center px-6 py-12">
                      <MarvelleLoader size="md" />
                    </div>
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-5 px-6 py-16 text-center">
                      <span
                        aria-hidden="true"
                        className="size-1.5 rounded-full bg-foreground"
                      />
                      <p className="eyebrow text-foreground/65">{t.emptyHeading}</p>
                      <p className="max-w-[30ch] text-pretty text-sm leading-relaxed text-foreground/65">
                        {t.emptyCopy(formatMoney(moneyFromAmount(freeShippingThreshold, currency), locale))}
                      </p>
                      <Link
                        href={withLocalePath('/collection/all', locale)}
                        onClick={closeCart}
                        className={buttonClasses({
                          className:
                            'mt-1 h-12 w-full max-w-[280px] rounded-full shadow-[0_6px_18px_rgba(0,0,0,0.18)]',
                        })}
                      >
                        {t.exploreCollection}
                      </Link>
                    </div>
                  )
                ) : (
                  <ul className="flex flex-col gap-3 px-4 py-4 lg:px-5">
                    {lines.map((line) => (
                      <CartLineItem
                        key={line.id}
                        line={line}
                        isPending={pendingLineIds.includes(line.id)}
                        maxQuantity={MAX_QUANTITY}
                        onUpdateQuantity={updateItem}
                        onRemove={removeItem}
                        onNavigate={closeCart}
                      />
                    ))}
                  </ul>
                )}
              </div>

              {/* Panel 1: Checkout */}
              <div className="flex flex-col gap-4 px-4 py-4 lg:px-5">
                <p className="mv-soft-raised rounded-[22px] p-4 text-xs leading-relaxed text-foreground">
                  <span className="eyebrow block">
                    {locale === 'en' ? 'Preview checkout' : 'Pré-visualização do checkout'}
                  </span>
                  <span className="mt-2 block text-foreground/70">
                    {locale === 'en'
                      ? "No payment is taken in preview mode. Connect your Shopify store and Checkout redirects to Shopify's secure checkout with live shipping and taxes."
                      : 'Nenhum pagamento é cobrado em modo de pré-visualização. Com a loja Shopify ligada, o checkout redireciona para o pagamento seguro com portes e impostos reais.'}
                  </span>
                </p>

                <ul className="mv-soft-raised flex flex-col rounded-[22px] px-4 py-2">
                  {lines.map((line) => (
                    <li
                      key={line.id}
                      className="flex justify-between gap-4 border-b border-black/[0.08] py-3.5 last:border-b-0"
                    >
                      <span className="flex min-w-0 flex-col gap-1">
                        <span className="eyebrow truncate text-foreground">
                          {line.merchandise.product.title}
                        </span>
                        <span className="text-xs text-foreground/65">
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

                <dl className="mv-soft-raised flex flex-col gap-3 rounded-[22px] p-4 text-xs">
                  <div className="flex items-center justify-between">
                    <dt className="text-foreground/65">{t.subtotal}</dt>
                    <dd className="tabular-nums text-foreground">
                      {formatMoney(moneyFromAmount(subtotal, currency), locale)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-foreground/65">
                      {locale === 'en' ? 'Estimated shipping' : 'Envio estimado'}
                    </dt>
                    <dd className="tabular-nums text-foreground">
                      {estimatedShipping === 0
                        ? locale === 'en'
                          ? 'Complimentary'
                          : 'Gratuito'
                        : formatMoney(moneyFromAmount(estimatedShipping, currency), locale)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between border-t border-black/[0.08] pt-3">
                    <dt className="eyebrow text-foreground">Total</dt>
                    <dd className="text-sm font-medium tabular-nums text-foreground">
                      {formatMoney(moneyFromAmount(estimatedTotal, currency), locale)}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Panel 2: Confirmed */}
              <div className="flex h-full flex-col items-center justify-center gap-4 px-6 py-14 text-center">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-[#ffb300]"
                />
                <p className="eyebrow text-foreground/65">
                  {locale === 'en' ? `Preview order ${orderId}` : `Encomenda de teste ${orderId}`}
                </p>
                <h2 className="text-balance text-2xl font-medium tracking-tight text-foreground">
                  {locale === 'en'
                    ? 'Thank you. Your ritual is on its way.'
                    : 'Obrigado. O seu ritual está a caminho.'}
                </h2>
                <p className="max-w-[36ch] text-pretty text-sm leading-relaxed text-foreground/65">
                  {locale === 'en'
                    ? 'This is a preview confirmation — no payment was processed and no order was placed.'
                    : 'Esta é uma confirmação de pré-visualização — nenhum pagamento foi processado.'}
                </p>
              </div>
            </TransitionPanel>
          </div>

          {/* Anchored footer actions */}
          {mode === 'bag' && lines.length > 0 && (() => {
            const formattedSubtotal = formatMoney(
              cart?.cost.subtotalAmount ?? moneyFromAmount(0, currency),
              locale,
            )
            const checkoutLabel = `${locale === 'en' ? 'Checkout' : 'Finalizar compra'} · ${formattedSubtotal}`

            return (
              <div className="shrink-0 border-t border-black/[0.06] bg-[#ffffff] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3.5 lg:px-5">
                <div className="flex flex-col gap-2">
                  <p className="flex items-center gap-1.5 text-xs text-foreground/75">
                    {remaining > 0 ? (
                      <span>
                        {t.addForFreeShippingPrefix}{' '}
                        <span className="font-semibold tabular-nums text-foreground">
                          {formatMoney(moneyFromAmount(remaining, currency), locale)}
                        </span>{' '}
                        {t.addForFreeShippingSuffix}
                      </span>
                    ) : (
                      <>
                        <span
                          aria-hidden="true"
                          className="size-2 shrink-0 rounded-full bg-[#ffb300] shadow-[0_0_8px_rgba(255,179,0,0.65)]"
                        />
                        <span className="font-medium text-foreground">
                          {t.freeShippingUnlocked}
                        </span>
                      </>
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

                <div className="mt-3">
                  <CartNifInput collapsible />
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <span className="eyebrow text-foreground">{t.subtotal}</span>
                  <span className="text-sm font-semibold tabular-nums text-foreground">
                    {formattedSubtotal}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-foreground/65">
                  {t.shippingTaxNote}
                </p>

                {isDemoCheckout ? (
                  <button
                    type="button"
                    onClick={() => changeMode('checkout')}
                    className={cn(
                      buttonClasses({
                        className: 'mt-3.5 h-[52px] w-full rounded-full tabular-nums',
                      }),
                    )}
                  >
                    {checkoutLabel}
                  </button>
                ) : (
                  <a
                    href={cart?.checkoutUrl ?? '#'}
                    onClick={(event) => {
                      if (window.self !== window.top && cart?.checkoutUrl) {
                        event.preventDefault()
                        window.open(cart.checkoutUrl, '_blank', 'noopener,noreferrer')
                      }
                    }}
                    className={buttonClasses({
                      className: 'mt-3.5 h-[52px] w-full rounded-full tabular-nums',
                    })}
                  >
                    {checkoutLabel}
                  </a>
                )}
              </div>
            )
          })()}

          {mode === 'checkout' && (
            <div className="grid shrink-0 grid-cols-[auto_1fr] gap-3 border-t border-black/[0.06] bg-[#ffffff] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 lg:px-5">
              <button
                type="button"
                onClick={() => changeMode('bag')}
                disabled={isPlacingOrder}
                className="mv-btn-3d-light inline-flex h-12 items-center justify-center rounded-full px-5 text-[11px] font-semibold uppercase tracking-[0.09em] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {locale === 'en' ? 'Back' : 'Voltar'}
              </button>
              <button
                type="button"
                onClick={handlePlaceOrder}
                disabled={isPlacingOrder || lines.length === 0}
                className={buttonClasses({
                  className: 'h-12 w-full rounded-full',
                })}
              >
                {isPlacingOrder
                  ? locale === 'en'
                    ? 'Placing order…'
                    : 'A confirmar…'
                  : locale === 'en'
                    ? 'Place order'
                    : 'Confirmar encomenda'}
              </button>
            </div>
          )}

          {mode === 'confirmed' && (
            <div className="shrink-0 border-t border-black/[0.06] bg-[#ffffff] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 lg:px-5">
              <DrawerClose
                className={buttonClasses({
                  className: 'h-12 w-full rounded-full',
                })}
              >
                {locale === 'en' ? 'Continue shopping' : 'Continuar a comprar'}
              </DrawerClose>
            </div>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  )
}
