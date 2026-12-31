'use client'

import { Show, UserButton } from '@clerk/nextjs'
import { Search, ShoppingBag } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useCart } from '@/components/cart/CartProvider'
import { LanguageSwitcher } from '@/components/i18n/LanguageSwitcher'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { Wordmark } from '@/components/ui/wordmark'
import type { NavItem } from '@/lib/sanity/types'
import { cn } from '@/lib/utils'
import { MegaMenu } from './MegaMenu'
import { useOverlays } from './OverlayProvider'

const navItemClass =
  'eyebrow relative inline-flex h-9 items-center rounded-full px-3.5 text-foreground/80 transition-all duration-150 ease-editorial hover:bg-foreground/[0.05] hover:text-foreground active:scale-[0.97]'

export function DesktopHeader({ nav }: { nav: NavItem[] }) {
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const closeTimer = useRef<number | null>(null)
  const pathname = usePathname()
  const { itemCount, openCart } = useCart()
  const { openSearch } = useOverlays()
  const { dict } = useLocale()

  const cancelClose = useCallback(() => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current)
      closeTimer.current = null
    }
  }, [])

  const scheduleClose = useCallback(() => {
    cancelClose()
    closeTimer.current = window.setTimeout(() => setOpenMenu(null), 140)
  }, [cancelClose])

  const openMega = useCallback(
    (label: string) => {
      cancelClose()
      setOpenMenu(label)
    },
    [cancelClose],
  )

  useEffect(() => {
    setOpenMenu(null)
  }, [pathname])

  useEffect(() => cancelClose, [cancelClose])

  const activeMega = nav.find((item) => item.label === openMenu && item.columns.length > 0) ?? null

  const handleOpenSearch = () => {
    setOpenMenu(null)
    openSearch()
  }

  const handleOpenBag = () => {
    setOpenMenu(null)
    openCart()
  }

  return (
    <header
      className="sticky top-0 z-40 hidden border-b border-black/[0.06] bg-background/90 backdrop-blur-xl lg:block"
      onMouseLeave={scheduleClose}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setOpenMenu(null)
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          cancelClose()
          setOpenMenu(null)
        }
      }}
    >
      <div className="mx-auto grid min-h-[72px] w-full max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center px-6 xl:px-10">
        <nav aria-label={dict.nav.primaryAria} className="flex items-center gap-1.5 xl:gap-2">
          {nav.map((item) =>
            item.columns.length > 0 ? (
              <button
                key={item.label}
                type="button"
                aria-expanded={openMenu === item.label}
                aria-controls="mega-menu"
                onMouseEnter={() => openMega(item.label)}
                onFocus={() => openMega(item.label)}
                onClick={() => openMega(item.label)}
                className={cn(
                  navItemClass,
                  'aria-expanded:bg-foreground aria-expanded:text-background aria-expanded:hover:bg-foreground aria-expanded:hover:text-background',
                )}
              >
                {item.label}
              </button>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                onMouseEnter={() => {
                  cancelClose()
                  setOpenMenu(null)
                }}
                className={navItemClass}
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <Link
          href="/"
          aria-label={dict.common.homeAria}
          className="inline-flex h-11 items-center justify-center rounded-full px-4 transition-opacity hover:opacity-75"
        >
          <Wordmark className="h-[26px]" />
        </Link>

        <div className="flex items-center justify-end gap-2.5 xl:gap-3">
          <LanguageSwitcher variant="header" />
          <button
            type="button"
            onClick={handleOpenSearch}
            className="inline-flex h-9 items-center gap-2 rounded-full border border-black/[0.08] bg-[#ffffff] px-3.5 text-[11px] font-medium uppercase tracking-[0.08em] text-foreground transition-all duration-150 hover:bg-[#ffffff] active:scale-[0.97]"
          >
            <Search aria-hidden="true" className="size-3.5 text-foreground/70" strokeWidth={1.6} />
            <span>{dict.nav.search}</span>
          </button>
          <Show when="signed-out">
            <Link
              href="/sign-in"
              onMouseEnter={() => {
                cancelClose()
                setOpenMenu(null)
              }}
              className={navItemClass}
            >
              {dict.nav.signIn}
            </Link>
          </Show>
          <Show when="signed-in">
            <div className="flex items-center gap-2">
              <Link
                href="/account"
                onMouseEnter={() => {
                  cancelClose()
                  setOpenMenu(null)
                }}
                className={navItemClass}
              >
                {dict.nav.account}
              </Link>
              <UserButton />
            </div>
          </Show>
          <button
            type="button"
            onClick={handleOpenBag}
            aria-label={dict.nav.openBagAria(itemCount)}
            className="inline-flex h-9 items-center gap-2 rounded-full bg-foreground px-4 text-[11px] font-medium uppercase tracking-[0.08em] text-background transition-all duration-150 hover:bg-primary-hover active:scale-[0.97]"
          >
            <ShoppingBag aria-hidden="true" className="size-3.5" strokeWidth={1.6} />
            <span>{dict.nav.bag}</span>
            {itemCount > 0 && (
              <span
                aria-hidden="true"
                className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-background px-1 text-[10px] font-medium tabular-nums text-foreground"
              >
                {itemCount > 99 ? '99+' : itemCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {activeMega && (
        <MegaMenu
          item={activeMega}
          onNavigate={() => setOpenMenu(null)}
          onMouseEnter={cancelClose}
        />
      )}
    </header>
  )
}
