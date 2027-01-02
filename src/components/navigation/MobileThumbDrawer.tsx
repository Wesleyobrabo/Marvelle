'use client'

import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useRef, useState, type SyntheticEvent, type TouchEvent } from 'react'
import useSWR from 'swr'
import { getCollectionAction } from '@/app/actions/navigation'
import { LanguageSwitcher } from '@/components/i18n/LanguageSwitcher'
import { useLocale } from '@/components/i18n/LocaleProvider'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from '@/components/ui/drawer'
import { TransitionPanel } from '@/components/ui/transition-panel'
import { formatMoney } from '@/lib/format'
import { withLocalePath } from '@/lib/i18n/config'
import type { MobileMenuItem } from '@/lib/sanity/types'

const SECONDARY_PILL_CLASS =
  'mv-btn-3d-light mv-no-select inline-flex h-[48px] w-full items-center justify-center rounded-full text-[11px] font-medium uppercase tracking-[0.09em]'

const PRIMARY_PILL_CLASS =
  'mv-btn-3d-dark mv-no-select inline-flex h-[48px] w-full items-center justify-center rounded-full text-[11px] font-medium uppercase tracking-[0.09em]'

const levelVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? 28 : -28,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? -28 : 28,
  }),
}

/**
 * Mobile menu as a soft rounded iOS bottom sheet with fixed standard height
 * and two smoothly sliding levels (root categories → category products).
 */
export function MobileThumbDrawer({
  open,
  onOpenChange,
  items,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  items: MobileMenuItem[]
}) {
  const [activeItem, setActiveItem] = useState<MobileMenuItem | null>(null)
  const [dragY, setDragY] = useState(0)
  const touchStartY = useRef<number | null>(null)
  const lastActiveItem = useRef<MobileMenuItem | null>(null)
  const { locale, dict } = useLocale()

  if (activeItem) {
    lastActiveItem.current = activeItem
  }

  const displayedCategory = activeItem ?? lastActiveItem.current
  const direction = activeItem ? 1 : -1

  const { data: collection, isLoading } = useSWR(
    open && activeItem?.collectionHandle
      ? (['menu-collection', activeItem.collectionHandle, locale] as const)
      : null,
    ([, handle]: readonly ['menu-collection', string, string]) => getCollectionAction(handle),
    { revalidateOnFocus: false, shouldRetryOnError: false },
  )

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setActiveItem(null)
      setDragY(0)
      touchStartY.current = null
    }
    onOpenChange(next)
  }

  const close = () => handleOpenChange(false)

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
      close()
    }
    touchStartY.current = null
    setDragY(0)
  }

  const stopSheetDrag = (event: SyntheticEvent) => {
    event.stopPropagation()
  }

  return (
    <Drawer open={open} onOpenChange={handleOpenChange}>
      <DrawerContent
        layout="bottom"
        className="mv-soft-sheet max-h-[78dvh] lg:hidden"
      >
        <div
          className="flex min-h-0 flex-1 flex-col"
          style={
            dragY > 0
              ? { transform: `translateY(${dragY}px)`, transition: 'none' }
              : undefined
          }
        >
        <div
          className="shrink-0 touch-none border-b border-black/[0.06]"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
        >
          <div
            aria-hidden="true"
            className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-foreground/20"
          />
          <div className="flex h-14 shrink-0 items-center justify-between gap-2 px-4">
            <div className="flex min-w-0 items-center gap-2.5">
              {activeItem ? (
                <>
                  <button
                    type="button"
                    aria-label={dict.common.back}
                    onClick={() => setActiveItem(null)}
                    className="mv-soft-raised-sm mv-soft-press mv-no-select flex size-11 shrink-0 items-center justify-center rounded-full text-foreground"
                  >
                    <ChevronLeft aria-hidden="true" className="size-4" strokeWidth={1.6} />
                  </button>
                  <DrawerTitle className="eyebrow truncate text-foreground">
                    {activeItem.label}
                  </DrawerTitle>
                </>
              ) : (
                <>
                  <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-[#ffb300]" />
                  <DrawerTitle className="eyebrow text-foreground">{dict.nav.menu}</DrawerTitle>
                </>
              )}
            </div>
            <DrawerClose
              aria-label={dict.common.close}
              className="mv-soft-raised-sm mv-soft-press mv-no-select flex size-11 shrink-0 items-center justify-center rounded-full text-foreground"
            >
              <X aria-hidden="true" className="size-4" strokeWidth={1.6} />
            </DrawerClose>
          </div>
        </div>
        <DrawerDescription className="sr-only">{dict.nav.mobileMenuDesc}</DrawerDescription>

        <div
          className="no-scrollbar min-h-[260px] flex-1 overflow-y-auto overflow-x-hidden overscroll-contain [-webkit-overflow-scrolling:touch]"
          onTouchStart={stopSheetDrag}
          onTouchMove={stopSheetDrag}
          onPointerDown={stopSheetDrag}
        >
          <TransitionPanel
            activeIndex={activeItem ? 1 : 0}
            custom={direction}
            variants={levelVariants}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Level 0: Root categories */}
            <div>
              <ul className="flex flex-col gap-3 px-4 py-4">
                {items.map((item) => {
                  const row = (
                    <>
                      <span className="relative block size-11 shrink-0 overflow-hidden rounded-[13px] bg-surface shadow-[inset_1px_1px_2px_rgba(0,0,0,0.06)]">
                        {item.imageUrl && (
                          <Image
                            src={item.imageUrl}
                            alt=""
                            fill
                            sizes="44px"
                            className="object-cover"
                          />
                        )}
                      </span>
                      <span className="eyebrow flex-1 text-left text-foreground">{item.label}</span>
                      <span
                        aria-hidden="true"
                        className="mv-soft-inset flex size-8 shrink-0 items-center justify-center rounded-full text-foreground/75"
                      >
                        {item.collectionHandle ? (
                          <ChevronRight className="size-3.5" strokeWidth={1.6} />
                        ) : (
                          <ArrowUpRight className="size-3.5" strokeWidth={1.6} />
                        )}
                      </span>
                    </>
                  )

                  return (
                    <li key={item.label}>
                      {item.collectionHandle ? (
                        <button
                          type="button"
                          onClick={() => setActiveItem(item)}
                          className="mv-soft-raised-sm mv-soft-press flex min-h-[60px] w-full items-center gap-3.5 rounded-[20px] px-2.5 py-2 text-foreground"
                        >
                          {row}
                        </button>
                      ) : (
                        <Link
                          href={withLocalePath(item.href ?? '/collection/all', locale)}
                          onClick={close}
                          className="mv-soft-raised-sm mv-soft-press flex min-h-[60px] w-full items-center gap-3.5 rounded-[20px] px-2.5 py-2 text-foreground"
                        >
                          {row}
                        </Link>
                      )}
                    </li>
                  )
                })}
              </ul>

              <div className="mx-4 flex flex-col gap-3 border-t border-black/[0.06] pb-5 pt-4">
                <LanguageSwitcher variant="mobile" />
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href={withLocalePath('/account', locale)}
                    onClick={close}
                    className="mv-soft-raised-sm mv-soft-press flex h-11 items-center justify-between rounded-full px-4 text-[10px] font-medium uppercase tracking-[0.09em] text-foreground"
                  >
                    <span>{dict.nav.clientAccount}</span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-3.5 shrink-0 text-foreground/65"
                      strokeWidth={1.6}
                    />
                  </Link>
                  <Link
                    href={withLocalePath('/client-care', locale)}
                    onClick={close}
                    className="mv-soft-raised-sm mv-soft-press flex h-11 items-center justify-between rounded-full px-4 text-[10px] font-medium uppercase tracking-[0.09em] text-foreground"
                  >
                    <span>{dict.nav.clientCare}</span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-3.5 shrink-0 text-foreground/65"
                      strokeWidth={1.6}
                    />
                  </Link>
                </div>
              </div>
            </div>

            {/* Level 1: Category products */}
            <div className="flex flex-col gap-3.5 px-4 py-4">
              {collection?.description && displayedCategory?.collectionHandle === collection.handle && (
                <p className="px-0.5 text-pretty text-xs leading-relaxed text-foreground/70">
                  {collection.description}
                </p>
              )}

              <ul className="flex flex-col gap-3">
                {isLoading &&
                  [0, 1, 2, 3].map((row) => (
                    <li
                      key={row}
                      aria-hidden="true"
                      className="mv-soft-raised-sm flex min-h-[64px] items-center gap-3.5 rounded-[20px] px-2.5 py-2"
                    >
                      <span className="mv-soft-inset size-12 shrink-0 animate-pulse rounded-[13px]" />
                      <span className="flex min-w-0 flex-1 flex-col gap-2">
                        <span className="mv-soft-inset h-3 w-2/3 animate-pulse rounded-full" />
                        <span className="mv-soft-inset h-2.5 w-1/3 animate-pulse rounded-full" />
                      </span>
                    </li>
                  ))}

                {!isLoading &&
                  collection?.products.map((product) => (
                    <li key={product.id}>
                      <Link
                        href={withLocalePath(`/product/${product.handle}`, locale)}
                        onClick={close}
                        className="mv-soft-raised-sm mv-soft-press flex min-h-[66px] items-center gap-3.5 rounded-[20px] px-2.5 py-2 text-foreground"
                      >
                        <span className="relative block size-12 shrink-0 overflow-hidden rounded-[13px] bg-surface shadow-[inset_1px_1px_2px_rgba(0,0,0,0.06)]">
                          {product.featuredImage && (
                            <Image
                              src={product.featuredImage.url}
                              alt=""
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          )}
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col gap-1">
                          <span className="eyebrow truncate text-foreground">{product.title}</span>
                          <span className="text-[11px] text-foreground/65">
                            {product.productType}
                          </span>
                        </span>
                        <span className="shrink-0 pr-1.5 text-xs font-medium tabular-nums text-foreground">
                          {formatMoney(product.priceRange.minVariantPrice, locale)}
                        </span>
                      </Link>
                    </li>
                  ))}

                {!isLoading && (!collection || collection.products.length === 0) && (
                  <li className="mv-soft-raised rounded-[22px] px-4 py-6 text-center text-xs text-foreground/70">
                    {dict.nav.emptyCategory}
                  </li>
                )}
              </ul>
            </div>
          </TransitionPanel>

          <div
            aria-hidden="true"
            className="pointer-events-none sticky bottom-0 h-6 bg-gradient-to-t from-[var(--mv-sheet-bg)] to-transparent"
          />
        </div>

        {/* Anchored footer controls */}
        {activeItem ? (
          <div className="grid shrink-0 grid-cols-3 gap-3 border-t border-black/[0.06] bg-[#ffffff] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3.5">
            <button
              type="button"
              onClick={() => setActiveItem(null)}
              className={SECONDARY_PILL_CLASS}
            >
              {dict.common.back}
            </button>
            <DrawerClose className={SECONDARY_PILL_CLASS}>{dict.common.close}</DrawerClose>
            <Link
              href={withLocalePath(
                activeItem.collectionHandle
                  ? `/collection/${activeItem.collectionHandle}`
                  : (activeItem.href ?? '/collection/all'),
                locale,
              )}
              onClick={close}
              className={PRIMARY_PILL_CLASS}
            >
              {dict.common.viewAll}
            </Link>
          </div>
        ) : (
          <div className="grid shrink-0 grid-cols-2 gap-3 border-t border-black/[0.06] bg-[#ffffff] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3.5">
            <DrawerClose className={SECONDARY_PILL_CLASS}>{dict.common.close}</DrawerClose>
            <Link
              href={withLocalePath('/collection/all', locale)}
              onClick={close}
              className={PRIMARY_PILL_CLASS}
            >
              {dict.common.viewAllTitle}
            </Link>
          </div>
        )}
        </div>
      </DrawerContent>
    </Drawer>
  )
}
