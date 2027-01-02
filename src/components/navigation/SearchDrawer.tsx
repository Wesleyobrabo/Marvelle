'use client'

import { ArrowUpRight, Search, X } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type TouchEvent } from 'react'
import useSWR from 'swr'
import { searchProductsAction } from '@/app/actions/search'
import { useLocale } from '@/components/i18n/LocaleProvider'
import {
  Drawer,
  DrawerClose,
  DrawerCloseButton,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from '@/components/ui/drawer'
import { TransitionPanel } from '@/components/ui/transition-panel'
import { formatMoney } from '@/lib/format'
import { type Locale, withLocalePath } from '@/lib/i18n/config'

const DEBOUNCE_MS = 150

type SearchKey = readonly ['search', Locale, string]

const panelVariants = {
  enter: { opacity: 0, y: 8 },
  center: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
}

export function SearchDrawer({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const { locale, dict } = useLocale()
  const t = dict.search
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [dragY, setDragY] = useState(0)
  const touchStartY = useRef<number | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => {
      inputRef.current?.focus()
    }, 80)
    return () => window.clearTimeout(timer)
  }, [open])

  useEffect(() => {
    const trimmed = query.trim()
    if (!trimmed) {
      setDebouncedQuery('')
      return
    }
    const timer = window.setTimeout(() => setDebouncedQuery(trimmed), DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [query])

  const {
    data: results,
    isLoading,
    isValidating,
  } = useSWR(
    open && debouncedQuery ? (['search', locale, debouncedQuery] as const) : null,
    ([, , term]: SearchKey) => searchProductsAction(term),
    {
      keepPreviousData: true,
      revalidateOnFocus: false,
      shouldRetryOnError: false,
    },
  )

  const trimmedQuery = query.trim()
  const hasQuery = trimmedQuery.length > 0
  const isSearching =
    hasQuery && (isLoading || isValidating || debouncedQuery !== trimmedQuery)

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setQuery('')
      setDebouncedQuery('')
      setDragY(0)
      touchStartY.current = null
    }
    onOpenChange(next)
  }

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
      handleOpenChange(false)
    }
    touchStartY.current = null
    setDragY(0)
  }

  return (
    <Drawer open={open} onOpenChange={handleOpenChange}>
      <DrawerContent layout="modal" className="mv-soft-sheet min-h-[52dvh] lg:min-h-0">
        <div
          className="flex min-h-0 flex-1 flex-col"
          style={
            dragY > 0
              ? { transform: `translateY(${dragY}px)`, transition: 'none' }
              : undefined
          }
        >
        <div
          className="shrink-0 touch-none lg:touch-auto"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
        >
          <div
            aria-hidden="true"
            className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-foreground/20 lg:hidden"
          />
          <div className="flex shrink-0 items-center gap-2.5 border-b border-black/[0.06] px-4 py-3 lg:px-6 lg:py-4">
            <div className="mv-soft-inset flex min-w-0 flex-1 items-center gap-2.5 rounded-full pl-4 pr-1 focus-within:ring-2 focus-within:ring-[#ffb300]">
              <Search
                aria-hidden="true"
                className="size-4 shrink-0 text-foreground/60"
                strokeWidth={1.5}
              />
              <form
                role="search"
                className="flex min-w-0 flex-1 items-center"
                onSubmit={(event) => {
                  event.preventDefault()
                  const q = query.trim()
                  if (!q) return
                  handleOpenChange(false)
                  router.push(withLocalePath(`/search?q=${encodeURIComponent(q)}`, locale))
                }}
              >
                <DrawerTitle className="sr-only">{t.title}</DrawerTitle>
                <input
                  ref={inputRef}
                  type="search"
                  inputMode="search"
                  enterKeyHint="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t.placeholder}
                  aria-label={t.placeholder}
                  autoComplete="off"
                  className="h-11 w-full min-w-0 bg-transparent text-base text-foreground outline-none placeholder:text-foreground/50 [&::-webkit-search-cancel-button]:hidden lg:h-12 lg:text-[15px]"
                />
              </form>
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('')
                    setDebouncedQuery('')
                    inputRef.current?.focus()
                  }}
                  aria-label={t.clearAria}
                  className="mv-soft-raised-sm mv-soft-press mv-no-select flex size-11 shrink-0 items-center justify-center rounded-full text-foreground"
                >
                  <X aria-hidden="true" className="size-4" strokeWidth={1.75} />
                </button>
              )}
            </div>
            <DrawerCloseButton className="hidden size-11 lg:inline-flex" />
          </div>
        </div>
        <DrawerDescription className="sr-only">
          {t.description}
        </DrawerDescription>

        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 lg:px-6">
          <TransitionPanel
            activeIndex={hasQuery ? 1 : 0}
            variants={panelVariants}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Panel 0: Popular searches & Browse */}
            <div className="flex flex-col gap-7 py-5">
              <section className="flex flex-col gap-3" aria-label={t.popularHeading}>
                <p className="eyebrow flex items-center gap-2 px-0.5 text-foreground/65">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ffb300]" />
                  {t.popularHeading}
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {t.popularTerms.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setQuery(term)}
                      className="mv-soft-raised-sm mv-soft-press inline-flex h-11 items-center rounded-full px-4 text-[11px] font-medium uppercase tracking-[0.08em] text-foreground"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </section>

              <section className="flex flex-col gap-3" aria-label={t.exploreHeading}>
                <p className="eyebrow flex items-center gap-2 px-0.5 text-foreground/65">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ffb300]" />
                  {t.exploreHeading}
                </p>
                <ul className="flex flex-col gap-2.5">
                  {t.quickLinks.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={withLocalePath(link.href, locale)}
                        onClick={() => handleOpenChange(false)}
                        className="mv-soft-raised-sm mv-soft-press flex h-12 items-center justify-between rounded-[18px] px-4 text-sm text-foreground"
                      >
                        <span>{link.label}</span>
                        <span
                          aria-hidden="true"
                          className="mv-soft-inset flex size-7 items-center justify-center rounded-full text-foreground/75"
                        >
                          <ArrowUpRight className="size-3.5" strokeWidth={1.6} />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {/* Panel 1: Live search results / skeleton / empty */}
            <div className="flex flex-col pb-5 pt-4">
              <p className="eyebrow px-0.5 pb-3 text-foreground/65" aria-live="polite">
                {isSearching
                  ? t.searching
                  : results
                    ? t.resultsCount(results.length)
                    : ''}
              </p>

              {results && results.length > 0 ? (
                <ul className="flex flex-col gap-2.5">
                  {results.map((product) => (
                    <li key={product.id}>
                      <Link
                        href={withLocalePath(`/product/${product.handle}`, locale)}
                        onClick={() => handleOpenChange(false)}
                        className="mv-soft-raised-sm mv-soft-press flex min-h-[72px] items-center gap-3.5 rounded-[20px] p-2.5 text-foreground"
                      >
                        <span className="relative block h-[56px] w-[46px] shrink-0 overflow-hidden rounded-[12px] bg-surface shadow-[inset_1px_1px_2px_rgba(0,0,0,0.06)]">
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
                          <span className="text-xs text-foreground/65">
                            {product.productType}
                          </span>
                        </span>
                        <span className="shrink-0 pr-1.5 text-xs font-medium tabular-nums text-foreground">
                          {formatMoney(product.priceRange.minVariantPrice, locale)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : isSearching ? (
                <div className="flex flex-col gap-2.5" aria-hidden="true">
                  {[0, 1, 2].map((row) => (
                    <div
                      key={row}
                      className="mv-soft-raised-sm flex items-center gap-3.5 rounded-[20px] p-2.5"
                    >
                      <div className="mv-soft-inset h-[56px] w-[46px] shrink-0 animate-pulse rounded-[12px]" />
                      <div className="flex flex-1 flex-col gap-2">
                        <div className="mv-soft-inset h-3 w-1/2 animate-pulse rounded-full" />
                        <div className="mv-soft-inset h-3 w-1/4 animate-pulse rounded-full" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mv-soft-raised flex flex-col gap-4 rounded-[22px] p-5">
                  <p className="text-sm leading-relaxed text-foreground/70">
                    {t.noResults(trimmedQuery)}
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {t.popularTerms.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term)}
                        className="mv-soft-raised-sm mv-soft-press inline-flex h-11 items-center rounded-full px-4 text-[11px] font-medium uppercase tracking-[0.08em] text-foreground"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </TransitionPanel>
        </div>

        {/* Mobile footer: controls anchored in the thumb zone */}
        <div className="shrink-0 border-t border-black/[0.06] bg-[#ffffff] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 lg:hidden">
          <DrawerClose className="mv-soft-raised-sm mv-soft-press inline-flex h-12 w-full items-center justify-center rounded-full text-[11px] font-medium uppercase tracking-[0.09em] text-foreground">
            {dict.common.close}
          </DrawerClose>
        </div>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
