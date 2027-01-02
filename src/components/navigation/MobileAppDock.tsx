'use client'

import { useUser } from '@clerk/nextjs'
import {
  ArrowUpRight,
  ChevronRight,
  LayoutGrid,
  ShoppingBag,
  User,
  X,
} from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, type TouchEvent } from 'react'
import { useCart } from '@/components/cart/CartProvider'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { AnimatedBackground } from '@/components/ui/animated-background'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from '@/components/ui/drawer'
import { TransitionPanel } from '@/components/ui/transition-panel'
import { BrandMark } from '@/components/ui/wordmark'
import { formatMoney, moneyFromAmount, toAmount } from '@/lib/format'
import { withLocalePath } from '@/lib/i18n/config'
import type { EditorialBanner } from '@/lib/sanity/types'

type DockTab = 'campaigns' | 'promotions'

const tabVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? 22 : -22,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? -22 : 22,
  }),
}

export function MobileAppDock({
  open,
  onOpenChange,
  announcementMessages,
  campaigns,
  onOpenMenu,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  announcementMessages: string[]
  campaigns: EditorialBanner[]
  onOpenMenu: () => void
}) {
  const [tab, setTab] = useState<DockTab>('campaigns')
  const [dragY, setDragY] = useState(0)
  const touchStartY = useRef<number | null>(null)
  const pathname = usePathname()
  const lastPathname = useRef(pathname)

  const { cart, itemCount, freeShippingThreshold, openCart } = useCart()
  const { isSignedIn, user } = useUser()
  const { locale, dict } = useLocale()
  const isEn = locale === 'en'
  const accountName = user?.firstName || user?.fullName || dict.nav.account
  const accountEmail =
    user?.primaryEmailAddress?.emailAddress ??
    (isEn ? 'Manage account' : 'Gerir conta')

  useEffect(() => {
    if (!open) {
      setTab('campaigns')
      setDragY(0)
      touchStartY.current = null
    }
  }, [open])

  useEffect(() => {
    if (lastPathname.current !== pathname) {
      lastPathname.current = pathname
      if (open) onOpenChange(false)
    }
  }, [pathname, open, onOpenChange])

  const currency = cart?.cost.subtotalAmount.currencyCode ?? 'EUR'
  const subtotal = cart ? toAmount(cart.cost.subtotalAmount) : 0
  const remaining = Math.max(0, freeShippingThreshold - subtotal)
  const shippingProgress =
    freeShippingThreshold > 0 ? Math.min(100, (subtotal / freeShippingThreshold) * 100) : 100
  const perks = announcementMessages.length > 0 ? announcementMessages : dict.nav.defaultPerks
  const direction = tab === 'promotions' ? 1 : -1

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartY.current = event.touches[0]?.clientY ?? null
  }

  const handleTouchMove = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStartY.current === null) return
    const currentY = event.touches[0]?.clientY ?? touchStartY.current
    const deltaY = currentY - touchStartY.current
    if (deltaY > 0) {
      setDragY(Math.min(deltaY, 260))
    }
  }

  const handleTouchEnd = () => {
    if (dragY > 56) {
      onOpenChange(false)
    }
    touchStartY.current = null
    setDragY(0)
  }

  const handleOpenBag = () => {
    onOpenChange(false)
    openCart()
  }

  const handleOpenMenu = () => {
    onOpenChange(false)
    onOpenMenu()
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent
        layout="dock"
        className="inset-x-2.5 bottom-[calc(10px+env(safe-area-inset-bottom))] lg:hidden"
      >
        <DrawerTitle className="sr-only">{dict.nav.quickDockAria}</DrawerTitle>
        <DrawerDescription className="sr-only">
          {isEn
            ? 'Quick access to campaigns, perks, account, bag and menu.'
            : 'Acesso rápido a campanhas, vantagens, conta, saco e menu.'}
        </DrawerDescription>

        <div
          className="mv-soft-dock flex h-[min(424px,74dvh)] flex-col overflow-hidden"
          style={
            dragY > 0
              ? {
                  transform: `translateY(${dragY}px)`,
                  transition: 'none',
                  willChange: 'transform',
                }
              : undefined
          }
        >
          {/* Compact swipeable header with iOS segmented control */}
          <div
            className="flex shrink-0 touch-none flex-col px-4 pb-2.5 pt-2.5"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
          >
            <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-foreground/20" />

            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex w-8 shrink-0 items-center justify-start">
                <BrandMark className="h-[13px] w-auto text-foreground" />
              </span>

              <div
                role="tablist"
                aria-label={isEn ? 'Quick dock sections' : 'Secções da dock rápida'}
                className="mv-soft-inset mv-no-select inline-flex items-center rounded-full p-1"
              >
                <AnimatedBackground
                  value={tab}
                  onValueChange={(id) => {
                    if (id === 'campaigns' || id === 'promotions') setTab(id)
                  }}
                  className="rounded-full bg-foreground shadow-[0_2px_6px_rgba(0,0,0,0.18)]"
                  transition={{ type: 'spring', bounce: 0.16, duration: 0.3 }}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === 'campaigns'}
                    data-id="campaigns"
                    className="mv-no-select h-11 whitespace-nowrap rounded-full px-3.5 text-[10px] font-medium uppercase tracking-[0.09em] text-foreground/70 transition-colors duration-150 data-[checked=true]:text-background"
                  >
                    {isEn ? 'Campaigns' : 'Campanhas'}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === 'promotions'}
                    data-id="promotions"
                    className="mv-no-select h-11 whitespace-nowrap rounded-full px-3.5 text-[10px] font-medium uppercase tracking-[0.09em] text-foreground/70 transition-colors duration-150 data-[checked=true]:text-background"
                  >
                    {isEn ? 'Promotions' : 'Vantagens'}
                  </button>
                </AnimatedBackground>
              </div>

              <DrawerClose
                aria-label={dict.nav.closeQuickDockAria}
                className="mv-soft-raised-sm mv-soft-press mv-no-select flex size-11 shrink-0 items-center justify-center rounded-full text-foreground"
              >
                <X aria-hidden="true" className="size-4" strokeWidth={1.6} />
              </DrawerClose>
            </div>
          </div>

          {/* Animated tab stage — fills remaining height smoothly */}
          <div className="min-h-0 flex-1 overflow-hidden px-4 pb-2.5 pt-1">
            <TransitionPanel
              activeIndex={tab === 'campaigns' ? 0 : 1}
              custom={direction}
              variants={tabVariants}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="h-full"
            >
              {/* Panel 0: Full-bleed Campaigns */}
              <div className="flex h-full flex-col justify-between">
                {campaigns.length > 0 ? (
                  <div className="no-scrollbar -mx-4 -my-1.5 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 py-3">
                    {campaigns.map((campaign) => (
                      <Link
                        key={campaign.title}
                        href={withLocalePath(campaign.href, locale)}
                        onClick={() => onOpenChange(false)}
                        className="mv-soft-raised mv-soft-press block w-[224px] shrink-0 snap-start rounded-[24px] p-2"
                      >
                        <div className="relative h-[164px] w-full overflow-hidden rounded-[17px] bg-surface">
                          <Image
                            src={campaign.imageUrl}
                            alt={campaign.alt}
                            fill
                            sizes="224px"
                            className="object-cover"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
                          />
                          <span className="absolute right-2.5 top-2.5 flex size-7 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md">
                            <ArrowUpRight
                              aria-hidden="true"
                              className="size-3.5"
                              strokeWidth={1.75}
                            />
                          </span>
                          <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                            <p className="truncate text-[13px] font-medium tracking-tight">
                              {campaign.title}
                            </p>
                            {campaign.subtitle && (
                              <p className="truncate text-[11px] text-white/75">
                                {campaign.subtitle}
                              </p>
                            )}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="h-[180px]" />
                )}

                <div className="flex shrink-0 items-center justify-between gap-2 px-0.5">
                  <p className="truncate text-[10px] tabular-nums text-foreground/65">
                    {freeShippingThreshold > 0
                      ? remaining === 0
                        ? dict.cart.freeShippingUnlocked
                        : dict.product.freeShippingAbove(
                            formatMoney(moneyFromAmount(freeShippingThreshold, currency), locale),
                          )
                      : isEn
                        ? 'Two complimentary samples with every order'
                        : 'Duas amostras gratuitas em cada encomenda'}
                  </p>
                  <Link
                    href={withLocalePath('/collection/all', locale)}
                    onClick={() => onOpenChange(false)}
                    className="inline-flex min-h-11 shrink-0 items-center px-2 -mr-2 text-[10px] font-medium uppercase tracking-[0.08em] text-foreground underline underline-offset-4 active:opacity-60"
                  >
                    {dict.common.viewAll}
                  </Link>
                </div>
              </div>

              {/* Panel 1: Promotions & Perks */}
              <div className="flex h-full flex-col justify-between">
                <div className="mv-soft-raised no-scrollbar flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto rounded-[24px] p-3.5">
                  {freeShippingThreshold > 0 && (
                    <div className="flex shrink-0 flex-col gap-2">
                      <p className="text-[11px] font-medium text-foreground">
                        {remaining === 0
                          ? dict.cart.freeShippingUnlocked
                          : `${dict.cart.addForFreeShippingPrefix} ${formatMoney(moneyFromAmount(remaining, currency), locale)} ${dict.cart.addForFreeShippingSuffix}`}
                      </p>
                      <div className="mv-soft-inset h-2 w-full overflow-hidden rounded-full p-[1px]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#ffb300] via-[#ffc533] to-[#ffd55c] shadow-[0_1px_6px_rgba(255,179,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.65)] transition-all duration-300"
                          style={{ width: `${Math.max(shippingProgress, subtotal > 0 ? 6 : 0)}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <ul className="flex flex-col gap-1.5 border-t border-black/[0.08] pt-2.5">
                    {perks.map((message) => (
                      <li
                        key={message}
                        className="flex items-start gap-2 text-[11px] leading-snug text-foreground/75"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#ffb300]"
                        />
                        <span>{message}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid shrink-0 grid-cols-2 gap-3 pt-2.5">
                  <Link
                    href={withLocalePath('/collection/new', locale)}
                    onClick={() => onOpenChange(false)}
                    className="mv-soft-raised-sm mv-soft-press flex h-11 items-center justify-between rounded-full px-4 text-[10px] font-medium uppercase tracking-[0.09em] text-foreground"
                  >
                    <span>{isEn ? 'New Arrivals' : 'Novidades'}</span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-3.5 shrink-0 text-foreground/65"
                      strokeWidth={1.6}
                    />
                  </Link>
                  <Link
                    href={withLocalePath('/collection/best-sellers', locale)}
                    onClick={() => onOpenChange(false)}
                    className="mv-soft-raised-sm mv-soft-press flex h-11 items-center justify-between rounded-full px-4 text-[10px] font-medium uppercase tracking-[0.09em] text-foreground"
                  >
                    <span>{isEn ? 'Best Sellers' : 'Mais Vendidos'}</span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-3.5 shrink-0 text-foreground/65"
                      strokeWidth={1.6}
                    />
                  </Link>
                </div>
              </div>
            </TransitionPanel>
          </div>

          {/* Single thumb-zone action row: Login / Clerk Account + Bag + Menu */}
          <div className="shrink-0 border-t border-black/[0.06] bg-[#ffffff] px-4 pb-4 pt-3.5">
            <div className="flex items-center gap-2.5">
              <Link
                href={isSignedIn ? withLocalePath('/account', locale) : '/sign-in'}
                onClick={() => onOpenChange(false)}
                className="mv-btn-3d-dark mv-no-select flex h-[50px] min-w-0 flex-1 items-center justify-between gap-2 rounded-full pl-2 pr-4"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-background/12">
                    {isSignedIn && user?.imageUrl ? (
                      <Image
                        src={user.imageUrl}
                        alt=""
                        width={32}
                        height={32}
                        className="size-8 rounded-full object-cover"
                      />
                    ) : (
                      <User aria-hidden="true" className="size-4" strokeWidth={1.6} />
                    )}
                  </span>
                  <span className="flex min-w-0 flex-col text-left leading-tight">
                    <span className="truncate text-[11px] font-medium uppercase tracking-[0.09em]">
                      {isSignedIn ? accountName : dict.nav.signIn}
                    </span>
                    <span className="truncate text-[10px] text-background/65">
                      {isSignedIn
                        ? accountEmail
                        : isEn
                          ? 'Account & orders'
                          : 'Conta & encomendas'}
                    </span>
                  </span>
                </span>
                <ChevronRight
                  aria-hidden="true"
                  className="size-4 shrink-0 text-background/75"
                  strokeWidth={1.6}
                />
              </Link>

              <button
                type="button"
                onClick={handleOpenBag}
                aria-label={dict.nav.openBagAria(itemCount)}
                className="mv-soft-raised-sm mv-soft-press relative flex size-[50px] shrink-0 items-center justify-center rounded-full text-foreground"
              >
                <ShoppingBag aria-hidden="true" className="size-[19px]" strokeWidth={1.55} />
                {itemCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute right-1.5 top-1.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#ffb300] px-1 text-[9px] font-bold tabular-nums text-[#000000] shadow-[0_1px_4px_rgba(255,179,0,0.45)]"
                  >
                    {itemCount > 99 ? '99+' : itemCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={handleOpenMenu}
                aria-label={dict.nav.menu}
                className="mv-soft-raised-sm mv-soft-press relative flex size-[50px] shrink-0 items-center justify-center rounded-full text-foreground"
              >
                <LayoutGrid aria-hidden="true" className="size-[19px]" strokeWidth={1.55} />
              </button>
            </div>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
