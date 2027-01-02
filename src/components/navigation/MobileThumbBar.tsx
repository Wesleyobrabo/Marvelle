'use client'

import {
  Check,
  ChevronsUp,
  Heart,
  LayoutGrid,
  Search,
  ShoppingBag,
  Store,
} from 'lucide-react'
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
  'mv-soft-raised-sm mv-soft-press mv-no-select relative flex h-12 w-full flex-col items-center justify-center gap-0.5 rounded-[18px] px-1 text-[9px] font-semibold uppercase tracking-[0.07em] text-foreground transition-all duration-150 ease-editorial active:scale-[0.96]'

const activePillClass =
  'mv-no-select relative flex h-12 w-full flex-col items-center justify-center gap-0.5 rounded-[18px] bg-[#0a0a0a] px-1 text-[9px] font-semibold uppercase tracking-[0.07em] text-[#ffffff] shadow-[4px_4px_10px_rgba(0,0,0,0.16),-3px_-3px_8px_#ffffff] transition-all duration-150 ease-editorial active:scale-[0.96]'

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

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      onClickCapture={handleClickCapture}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex flex-col items-center px-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      {/* Expandable AMOLED pill: shows DESLIZE until first interaction, expands for notifications, or stays as a sleek grabber handle */}
      <div
        aria-live="polite"
        className="relative z-10 -mb-1 flex w-full max-w-[460px] justify-center overflow-visible transition-all duration-300 ease-editorial"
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
            'mv-no-select pointer-events-auto relative inline-flex touch-none items-center justify-center gap-2 whitespace-nowrap rounded-t-[18px] border border-b-0 transition-all duration-300 ease-editorial after:absolute after:-inset-x-3 after:-inset-y-2.5 after:content-[""] active:scale-95',
            notification
              ? 'h-9 min-w-[230px] max-w-[92%] border-[#ffb300]/45 bg-[#0a0a0a] px-4 text-[#ffffff] shadow-[0_-8px_22px_rgba(0,0,0,0.34)]'
              : !dockDiscovered
                ? 'h-[30px] min-w-[112px] border-black bg-[#0a0a0a] px-3.5 text-[#ffffff] shadow-[0_-6px_16px_rgba(0,0,0,0.22)]'
                : 'h-[18px] min-w-[64px] border-black/[0.08] bg-[rgb(244_243_241/0.94)] px-3 text-foreground/45 backdrop-blur-md',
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
          ) : !dockDiscovered ? (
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
          ) : (
            <span
              aria-hidden="true"
              className="h-1 w-8 rounded-full bg-foreground/25"
            />
          )}
        </button>
      </div>

      {/* 3D neumorphic floating card bar matching MobileAppDock */}
      <nav
        aria-label={dict.nav.quickNavAria}
        className="mv-soft-dock pointer-events-auto w-full touch-none rounded-[24px] p-1.5"
      >
        <div
          className={cn(
            'grid grid-cols-4 gap-1.5 transition-all duration-200 ease-editorial',
            notification && 'scale-[0.985] opacity-45',
          )}
        >
          <button type="button" onClick={openMenu} className={pillCellClass}>
            <LayoutGrid aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.65} />
            <span className="truncate">{dict.nav.menu}</span>
          </button>
          <button type="button" onClick={openSearch} className={pillCellClass}>
            <Search aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.65} />
            <span className="truncate">{dict.nav.search}</span>
          </button>
          <Link
            href={withLocalePath('/collection/all', locale)}
            className={shopActive ? activePillClass : pillCellClass}
          >
            <Store
              aria-hidden="true"
              className={cn('size-4 shrink-0', shopActive && 'text-[#ffb300]')}
              strokeWidth={1.65}
            />
            <span className="truncate">{dict.nav.shop}</span>
          </Link>
          <button
            type="button"
            onClick={openCart}
            aria-label={dict.nav.openBagAria(itemCount)}
            className={bagActive ? activePillClass : pillCellClass}
          >
            <span className="relative inline-flex items-center justify-center">
              <ShoppingBag
                aria-hidden="true"
                className={cn('size-4 shrink-0', bagActive && 'text-[#ffb300]')}
                strokeWidth={1.65}
              />
              {itemCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -right-2.5 -top-1.5 inline-flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-[#ffb300] px-1 text-[9px] font-bold tabular-nums leading-none text-[#000000] shadow-[0_1px_4px_rgba(255,179,0,0.45)]"
                >
                  {itemCount > 99 ? '99+' : itemCount}
                </span>
              )}
            </span>
            <span className="truncate">{dict.nav.bag}</span>
          </button>
        </div>
      </nav>
    </div>
  )
}
