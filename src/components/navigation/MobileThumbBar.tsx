'use client'

import { Check, ChevronsUp, Heart, ShoppingBag } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type MouseEvent, type TouchEvent } from 'react'
import { useCart } from '@/components/cart/CartProvider'
import { useLocale } from '@/components/i18n/LocaleProvider'
import {
  subscribeDockNotifications,
  type DockNotification,
} from '@/lib/dock-notify'
import { withLocalePath } from '@/lib/i18n/config'
import { cn } from '@/lib/utils'
import { useOverlays } from './OverlayProvider'

const DISCOVERED_KEY = 'marvelle_dock_discovered'

const pillCellClass =
  'mv-soft-raised-sm mv-soft-press mv-no-select relative flex h-11 w-full items-center justify-center gap-1 rounded-full px-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-foreground transition-all duration-150 ease-editorial'

const activePillClass =
  'mv-no-select relative flex h-11 w-full items-center justify-center gap-1 rounded-full bg-[#000000] px-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#ffffff] shadow-[4px_4px_10px_#cccccc,-3px_-3px_8px_#ffffff] transition-all duration-150 ease-editorial active:scale-[0.97]'

/** Floating 3D neumorphic bottom navigation for < 1024px with expandable AMOLED pill notifications. */
export function MobileThumbBar() {
  const pathname = usePathname()
  const router = useRouter()
  const { itemCount, isOpen: isCartOpen, openCart } = useCart()
  const { openSearch, openMenu, isDockOpen, openDock } = useOverlays()
  const { locale, dict } = useLocale()
  const isEn = locale === 'en'
  const collectionPrefix = withLocalePath('/collection', locale)
  const cartPath = withLocalePath('/cart', locale)
  const shopActive = pathname.startsWith('/collection') || pathname.startsWith(collectionPrefix)
  const bagActive = isCartOpen || pathname === '/cart' || pathname === cartPath
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const suppressClickUntil = useRef(0)
  const notifTimerRef = useRef<number | null>(null)

  const [dockDiscovered, setDockDiscovered] = useState(false)
  const [notification, setNotification] = useState<DockNotification | null>(null)

  useEffect(() => {
    try {
      if (window.localStorage.getItem(DISCOVERED_KEY) === '1') {
        setDockDiscovered(true)
      }
    } catch {
      // Ignore storage read errors
    }
  }, [])

  const markDiscovered = () => {
    if (dockDiscovered) return
    setDockDiscovered(true)
    try {
      window.localStorage.setItem(DISCOVERED_KEY, '1')
    } catch {
      // Ignore storage write errors
    }
  }

  useEffect(() => {
    return subscribeDockNotifications((next) => {
      if (notifTimerRef.current !== null) {
        window.clearTimeout(notifTimerRef.current)
      }
      setNotification(next)
      notifTimerRef.current = window.setTimeout(() => {
        setNotification(null)
        notifTimerRef.current = null
      }, next.durationMs ?? 2500)
    })
  }, [])

  useEffect(() => {
    return () => {
      if (notifTimerRef.current !== null) {
        window.clearTimeout(notifTimerRef.current)
      }
    }
  }, [])

  const dismissNotification = () => {
    if (notifTimerRef.current !== null) {
      window.clearTimeout(notifTimerRef.current)
      notifTimerRef.current = null
    }
    setNotification(null)
  }

  const handleOpenDock = () => {
    markDiscovered()
    dismissNotification()
    openDock()
  }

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
      handleOpenDock()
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

  const handlePillClick = () => {
    if (notification) {
      const action = notification.action
      dismissNotification()
      if (action === 'cart') openCart()
      else if (action === 'account') router.push(withLocalePath('/account', locale))
      return
    }
    handleOpenDock()
  }

  const showTopPill = Boolean(notification) || !dockDiscovered

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      onClickCapture={handleClickCapture}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex flex-col items-center px-2.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      {/* Expandable AMOLED pill: shows DESLIZE until first interaction, or expands for notifications and retracts cleanly */}
      <div
        aria-live="polite"
        inert={!showTopPill || undefined}
        className={cn(
          'relative z-10 -mb-1 flex w-full max-w-[460px] justify-center overflow-hidden transition-all duration-300 ease-editorial',
          showTopPill
            ? 'max-h-11 opacity-100 translate-y-0'
            : 'pointer-events-none max-h-0 opacity-0 translate-y-2',
        )}
      >
        <button
          type="button"
          onClick={handlePillClick}
          aria-label={
            notification
              ? notification.message
              : isEn
                ? 'Swipe up to open quick dock'
                : 'Deslize para abrir a dock rápida'
          }
          aria-expanded={notification ? undefined : isDockOpen}
          className={cn(
            'mv-no-select pointer-events-auto inline-flex touch-none items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-t-[18px] border border-b-0 bg-[#000000] text-[#ffffff] transition-all duration-300 ease-editorial active:scale-95',
            notification
              ? 'h-9 min-w-[230px] max-w-[92%] border-[#ffb300]/45 px-4 shadow-[0_-8px_22px_rgba(0,0,0,0.34)]'
              : 'h-[28px] min-w-[108px] border-black px-3.5 shadow-[0_-6px_16px_rgba(0,0,0,0.22)]',
          )}
        >
          {notification ? (
            <>
              {notification.kind === 'heart' && (
                <Heart
                  aria-hidden="true"
                  className="size-3.5 shrink-0 fill-[#ffb300] text-[#ffb300]"
                />
              )}
              {notification.kind === 'bag' && (
                <ShoppingBag
                  aria-hidden="true"
                  className="size-3.5 shrink-0 text-[#ffb300]"
                  strokeWidth={2}
                />
              )}
              {notification.kind === 'check' && (
                <Check
                  aria-hidden="true"
                  className="size-3.5 shrink-0 text-[#ffb300]"
                  strokeWidth={2.4}
                />
              )}
              <span className="truncate text-[10px] font-semibold uppercase tracking-[0.1em] text-[#ffffff]">
                {notification.message}
              </span>
            </>
          ) : (
            <>
              <ChevronsUp
                aria-hidden="true"
                className={cn(
                  'size-3.5 text-[#ffb300] transition-transform duration-200',
                  isDockOpen
                    ? 'rotate-180'
                    : 'animate-[mv-dock-nudge_3.2s_ease-in-out_infinite]',
                )}
                strokeWidth={2.2}
              />
              <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#ffffff]">
                {isEn ? 'Swipe up' : 'Deslize'}
              </span>
            </>
          )}
        </button>
      </div>

      {/* 3D neumorphic floating card bar matching MobileAppDock */}
      <nav
        aria-label={dict.nav.quickNavAria}
        className="mv-soft-dock pointer-events-auto w-full touch-none rounded-[24px] p-2"
      >
        <div
          className={cn(
            'grid grid-cols-4 gap-2 transition-all duration-200 ease-editorial',
            notification && 'scale-[0.985] opacity-45',
          )}
        >
          <button type="button" onClick={openMenu} className={pillCellClass}>
            <span>{dict.nav.menu}</span>
          </button>
          <button type="button" onClick={openSearch} className={pillCellClass}>
            <span>{dict.nav.search}</span>
          </button>
          <Link
            href={withLocalePath('/collection/all', locale)}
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
            aria-label={dict.nav.openBagAria(itemCount)}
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
