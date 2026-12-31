'use client'

import { ChevronsUp } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useRef, type MouseEvent, type TouchEvent } from 'react'
import { useCart } from '@/components/cart/CartProvider'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { cn } from '@/lib/utils'
import { useOverlays } from './OverlayProvider'

const pillCellClass =
  'mv-soft-raised-sm mv-soft-press relative flex h-11 w-full items-center justify-center gap-1 rounded-full px-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-foreground transition-all duration-150 ease-editorial'

const activePillClass =
  'relative flex h-11 w-full items-center justify-center gap-1 rounded-full bg-[#000000] px-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#ffffff] shadow-[4px_4px_10px_#cccccc,-3px_-3px_8px_#ffffff] transition-all duration-150 ease-editorial active:scale-[0.97]'

/** Floating 3D neumorphic bottom navigation for < 1024px matching the Quick Dock. */
export function MobileThumbBar() {
  const pathname = usePathname()
  const { itemCount, isOpen: isCartOpen, openCart } = useCart()
  const { openSearch, openMenu, isDockOpen, openDock } = useOverlays()
  const { locale, dict } = useLocale()
  const isEn = locale === 'en'
  const shopActive = pathname.startsWith('/collection')
  const bagActive = isCartOpen || pathname === '/cart'
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const suppressClickUntil = useRef(0)

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0]
    if (!touch) return
    touchStart.current = { x: touch.clientX, y: touch.clientY }
  }

  const handleTouchMove = (event: TouchEvent<HTMLDivElement>) => {
    if (!touchStart.current) return
    const touch = event.touches[0]
    if (!touch) return
    const dx = Math.abs(touch.clientX - touchStart.current.x)
    const dy = touchStart.current.y - touch.clientY
    if (dy >= 18 && dx < 40) {
      openDock()
      suppressClickUntil.current = Date.now() + 450
      touchStart.current = null
    }
  }

  const handleTouchEnd = () => {
    touchStart.current = null
  }

  const handleClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (Date.now() < suppressClickUntil.current) {
      event.preventDefault()
      event.stopPropagation()
    }
  }

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      onClickCapture={handleClickCapture}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex flex-col items-center px-2.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      {/* High-contrast AMOLED pull-up dock handle with clear swipe-up affordance */}
      <button
        type="button"
        onClick={openDock}
        aria-label={isEn ? 'Swipe up to open quick dock' : 'Deslize para abrir a dock rápida'}
        aria-expanded={isDockOpen}
        className="pointer-events-auto relative z-10 -mb-1 flex h-9 touch-none select-none items-end justify-center px-3"
      >
        <span className="flex h-[28px] items-center gap-1.5 rounded-t-[16px] border border-b-0 border-black bg-[#000000] px-3.5 text-[#ffffff] shadow-[0_-6px_16px_rgba(0,0,0,0.22)] transition-transform duration-150 active:scale-95">
          <ChevronsUp
            aria-hidden="true"
            className={cn(
              'size-3.5 text-[#ffb300] transition-transform duration-200',
              isDockOpen ? 'rotate-180' : 'animate-[mv-dock-nudge_3.2s_ease-in-out_infinite]',
            )}
            strokeWidth={2.2}
          />
          <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#ffffff]">
            {isEn ? 'Swipe up' : 'Deslize'}
          </span>
        </span>
      </button>

      {/* 3D neumorphic floating card bar matching MobileAppDock */}
      <nav
        aria-label={dict.nav.quickNavAria}
        className="mv-soft-dock pointer-events-auto w-full touch-none rounded-[24px] p-2"
      >
        <div className="grid grid-cols-4 gap-2">
          <button type="button" onClick={openMenu} className={pillCellClass}>
            <span>{dict.nav.menu}</span>
          </button>
          <button type="button" onClick={openSearch} className={pillCellClass}>
            <span>{dict.nav.search}</span>
          </button>
          <Link
            href="/collection/all"
            className={shopActive ? activePillClass : pillCellClass}
          >
            {shopActive && (
              <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-[#ffb300]" />
            )}
            <span>{dict.nav.shop}</span>
          </Link>
          <button
            type="button"
            onClick={openCart}
            className={bagActive ? activePillClass : pillCellClass}
          >
            {bagActive && (
              <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-[#ffb300]" />
            )}
            <span className="inline-flex items-center gap-0.5">
              {dict.nav.bag}
              {itemCount > 0 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'tabular-nums',
                    !bagActive && 'text-foreground',
                  )}
                >
                  ({itemCount > 99 ? '99+' : itemCount})
                </span>
              )}
            </span>
          </button>
        </div>
      </nav>
    </div>
  )
}
