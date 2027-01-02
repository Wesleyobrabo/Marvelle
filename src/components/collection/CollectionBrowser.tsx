'use client'

import { SlidersHorizontal, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { ProductGrid } from '@/components/product/ProductGrid'
import { AnimatedBackground } from '@/components/ui/animated-background'
import { buttonClasses } from '@/components/ui/button'
import type { Product } from '@/lib/shopify/types'
import { CollectionFilterDrawer } from './CollectionFilterDrawer'
import {
  buildFilterOptions,
  countActiveFilters,
  EMPTY_FILTERS,
  filterAndSortProducts,
  filterProducts,
  formatFilterValueLabel,
  parseFilterParam,
  toggleValue,
  type FilterGroupKey,
  type FilterState,
  type SortValue,
} from './collectionFilters'

const ALL_CATEGORIES_ID = '__all__'

export function CollectionBrowser({ products }: { products: Product[] }) {
  const { locale, dict } = useLocale()
  const t = dict.collection
  const options = useMemo(() => buildFilterOptions(products), [products])

  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS)
  const [sort, setSort] = useState<SortValue>('featured')
  const [urlHydrated, setUrlHydrated] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [draftFilters, setDraftFilters] = useState<FilterState>(EMPTY_FILTERS)
  const [draftSort, setDraftSort] = useState<SortValue>('featured')

  // Restore filters/sort from URL search params (accepts canonical keys and legacy localized aliases)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const nextFilters: FilterState = {
      categories: parseFilterParam('categories', params.get('cat')),
      colors: parseFilterParam('colors', params.get('color')),
      sizes: parseFilterParam('sizes', params.get('size')),
    }
    const rawSort = params.get('sort') as SortValue | null
    const validSorts: SortValue[] = ['featured', 'price-asc', 'price-desc', 'name-asc']
    if (nextFilters.categories.length || nextFilters.colors.length || nextFilters.sizes.length) {
      setFilters(nextFilters)
    }
    if (rawSort && validSorts.includes(rawSort)) {
      setSort(rawSort)
    }
    setUrlHydrated(true)
  }, [])

  // Keep URL search params synchronized without triggering full navigation (preserving unrelated params like `q`)
  useEffect(() => {
    if (!urlHydrated) return
    const params = new URLSearchParams(window.location.search)
    if (filters.categories.length) params.set('cat', filters.categories.join(','))
    else params.delete('cat')
    if (filters.colors.length) params.set('color', filters.colors.join(','))
    else params.delete('color')
    if (filters.sizes.length) params.set('size', filters.sizes.join(','))
    else params.delete('size')
    if (sort !== 'featured') params.set('sort', sort)
    else params.delete('sort')
    const query = params.toString()
    const nextUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname
    window.history.replaceState(null, '', nextUrl)
  }, [filters, sort, urlHydrated])

  const visibleProducts = useMemo(
    () => filterAndSortProducts(products, filters, sort),
    [products, filters, sort],
  )
  const activeCount = countActiveFilters(filters) + (sort !== 'featured' ? 1 : 0)

  const draftResultCount = useMemo(
    () => filterProducts(products, draftFilters).length,
    [products, draftFilters],
  )
  const draftActiveCount = countActiveFilters(draftFilters) + (draftSort !== 'featured' ? 1 : 0)

  const activeCategoryPill =
    filters.categories.length === 0
      ? ALL_CATEGORIES_ID
      : filters.categories.length === 1
        ? filters.categories[0]
        : ''

  const handleCategoryPillChange = (id: string | null) => {
    if (!id || id === ALL_CATEGORIES_ID) {
      setFilters((current) => ({ ...current, categories: [] }))
      return
    }
    setFilters((current) => ({ ...current, categories: [id] }))
  }

  const openDrawer = () => {
    setDraftFilters(filters)
    setDraftSort(sort)
    setDrawerOpen(true)
  }

  const applyDraft = () => {
    setFilters(draftFilters)
    setSort(draftSort)
    setDrawerOpen(false)
  }

  const clearAll = () => {
    setFilters(EMPTY_FILTERS)
    setSort('featured')
  }

  const toggleFilter = (group: FilterGroupKey, value: string) => {
    setFilters((current) => ({ ...current, [group]: toggleValue(current[group], value) }))
  }

  const toggleDraftFilter = (group: FilterGroupKey, value: string) => {
    setDraftFilters((current) => ({
      ...current,
      [group]: toggleValue(current[group], value),
    }))
  }

  const activeChips: { key: string; label: string; onRemove: () => void }[] = [
    ...(sort !== 'featured'
      ? [
          {
            key: 'sort',
            label: `${t.sortPrefix} ${t.sortLabels[sort]}`,
            onRemove: () => setSort('featured'),
          },
        ]
      : []),
    ...filters.categories.map((value) => ({
      key: `category-${value}`,
      label: formatFilterValueLabel('categories', value, locale, options.labels),
      onRemove: () => toggleFilter('categories', value),
    })),
    ...filters.colors.map((value) => ({
      key: `color-${value}`,
      label: formatFilterValueLabel('colors', value, locale, options.labels),
      onRemove: () => toggleFilter('colors', value),
    })),
    ...filters.sizes.map((value) => ({
      key: `size-${value}`,
      label: formatFilterValueLabel('sizes', value, locale, options.labels),
      onRemove: () => toggleFilter('sizes', value),
    })),
  ]

  const categoryPills =
    options.categories.length > 1 ? [ALL_CATEGORIES_ID, ...options.categories] : []

  return (
    <div className="flex flex-col gap-5 pt-5 lg:pt-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        {categoryPills.length > 0 ? (
          <div className="no-scrollbar -mx-4 flex overflow-x-auto px-4 py-1.5 -my-1.5 sm:mx-0 sm:px-1.5">
            <div className="mv-soft-inset inline-flex shrink-0 items-center gap-0.5 rounded-full p-1">
              <AnimatedBackground
                value={activeCategoryPill}
                onValueChange={handleCategoryPillChange}
                className="rounded-full bg-foreground"
                transition={{
                  type: 'spring',
                  bounce: 0.15,
                  duration: 0.32,
                }}
              >
                {categoryPills.map((category) => (
                  <button
                    key={category}
                    type="button"
                    data-id={category}
                    className="h-11 whitespace-nowrap rounded-full px-4 text-[10px] font-medium uppercase tracking-[0.09em] text-foreground/75 transition-colors duration-150 hover:text-foreground data-[checked=true]:text-background sm:h-9 sm:px-3.5"
                  >
                    {category === ALL_CATEGORIES_ID
                      ? dict.common.viewAllTitle
                      : formatFilterValueLabel('categories', category, locale, options.labels)}
                  </button>
                ))}
              </AnimatedBackground>
            </div>
          </div>
        ) : (
          <p
            aria-live="polite"
            className="text-[11px] uppercase tracking-[0.08em] text-muted-foreground tabular-nums"
          >
            {activeCount > 0 ? t.showingOf(visibleProducts.length, products.length) : ''}
          </p>
        )}

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          {categoryPills.length > 0 && activeCount > 0 && (
            <p
              aria-live="polite"
              className="text-[11px] uppercase tracking-[0.08em] text-foreground/60 tabular-nums"
            >
              {t.showingOf(visibleProducts.length, products.length)}
            </p>
          )}
          <button
            type="button"
            onClick={openDrawer}
            aria-haspopup="dialog"
            className="mv-soft-raised-sm mv-soft-press ml-auto inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[10px] font-medium uppercase tracking-[0.1em] text-foreground sm:ml-0"
          >
            <SlidersHorizontal aria-hidden="true" className="size-3.5" strokeWidth={1.6} />
            <span>{t.filterAndSort}</span>
            {activeCount > 0 && (
              <span className="flex h-[20px] min-w-[20px] items-center justify-center rounded-full bg-[#ffb300] px-1.5 text-[10px] font-semibold tabular-nums text-[#000000]">
                {activeCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {activeChips.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center gap-2"
          >
            <AnimatePresence initial={false}>
              {activeChips.map((chip) => (
                <motion.button
                  key={chip.key}
                  layout
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  type="button"
                  onClick={chip.onRemove}
                  aria-label={t.removeFilterAria(chip.label)}
                  className="mv-soft-raised-sm mv-soft-press inline-flex h-11 items-center gap-1.5 rounded-full px-4 text-[10px] font-medium uppercase tracking-[0.08em] text-foreground sm:h-9 sm:px-3.5"
                >
                  {chip.label}
                  <X aria-hidden="true" className="size-3" strokeWidth={1.6} />
                </motion.button>
              ))}
            </AnimatePresence>
            <button
              type="button"
              onClick={clearAll}
              className="h-11 px-2.5 text-[10px] font-medium uppercase tracking-[0.08em] text-foreground/65 underline underline-offset-4 transition-colors duration-150 hover:text-foreground sm:h-9 sm:px-2"
            >
              {t.clearAll}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {visibleProducts.length > 0 ? (
        <ProductGrid products={visibleProducts} priorityCount={4} />
      ) : (
        <div className="mv-soft-card flex flex-col items-center gap-4 px-6 py-16 text-center">
          <p className="eyebrow flex items-center gap-2 text-muted-foreground">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-foreground" />
            {t.noMatches}
          </p>
          <p className="max-w-[38ch] text-pretty text-sm leading-relaxed text-muted-foreground">
            {t.noMatchesCopy}
          </p>
          <button
            type="button"
            onClick={clearAll}
            className={buttonClasses({ variant: 'outline', size: 'sm', className: 'rounded-full' })}
          >
            {t.clearAllFilters}
          </button>
        </div>
      )}

      <CollectionFilterDrawer
        open={drawerOpen}
        onOpenChange={(open) => {
          if (open) openDrawer()
          else setDrawerOpen(false)
        }}
        options={options}
        filters={draftFilters}
        sort={draftSort}
        onToggle={toggleDraftFilter}
        onSortChange={setDraftSort}
        onClear={() => {
          setDraftFilters(EMPTY_FILTERS)
          setDraftSort('featured')
        }}
        onApply={applyDraft}
        resultCount={draftResultCount}
        activeCount={draftActiveCount}
      />
    </div>
  )
}
