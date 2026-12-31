'use client'

import { useLocale } from '@/components/i18n/LocaleProvider'
import {
  Drawer,
  DrawerCloseButton,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from '@/components/ui/drawer'
import { CollectionFilterPanel } from './CollectionFilterPanel'
import type {
  FilterGroupKey,
  FilterOptions,
  FilterState,
  SortValue,
} from './collectionFilters'

type CollectionFilterDrawerProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  options: FilterOptions
  filters: FilterState
  sort: SortValue
  onToggle: (group: FilterGroupKey, value: string) => void
  onSortChange: (sort: SortValue) => void
  onClear: () => void
  onApply: () => void
  resultCount: number
  activeCount: number
}

/** Soft rounded bottom sheet on mobile, crisp right-hand drawer on desktop. */
export function CollectionFilterDrawer({
  open,
  onOpenChange,
  options,
  filters,
  sort,
  onToggle,
  onSortChange,
  onClear,
  onApply,
  resultCount,
  activeCount,
}: CollectionFilterDrawerProps) {
  const { dict } = useLocale()
  const t = dict.collection

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent layout="responsive" className="mv-soft-sheet">
        <div
          aria-hidden="true"
          className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-foreground/20 lg:hidden"
        />
        <div className="flex shrink-0 items-center justify-between border-b border-black/[0.06] py-2.5 pl-5 pr-3 lg:py-3 lg:pl-6">
          <DrawerTitle className="eyebrow flex items-center gap-2 text-foreground">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-foreground" />
            {t.filterAndSort}
          </DrawerTitle>
          <DrawerCloseButton />
        </div>
        <DrawerDescription className="sr-only">
          {t.filterDrawerDesc}
        </DrawerDescription>

        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 lg:px-5">
          <CollectionFilterPanel
            options={options}
            filters={filters}
            sort={sort}
            onToggle={onToggle}
            onSortChange={onSortChange}
          />
        </div>

        <div className="grid shrink-0 grid-cols-[auto_1fr] gap-3 border-t border-black/[0.06] bg-[#efefef] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3.5 lg:px-5">
          <button
            type="button"
            onClick={onClear}
            disabled={activeCount === 0}
            className="mv-soft-raised-sm mv-soft-press inline-flex h-12 items-center justify-center rounded-full px-5 text-[11px] font-medium uppercase tracking-[0.09em] text-foreground disabled:cursor-not-allowed disabled:opacity-40"
          >
            {t.clearAll}
          </button>
          <button
            type="button"
            onClick={onApply}
            className="inline-flex h-12 w-full items-center justify-center rounded-full bg-foreground px-6 text-[11px] font-medium uppercase tracking-[0.09em] text-background shadow-[0_6px_18px_rgba(0,0,0,0.18)] transition-all duration-150 active:scale-[0.985]"
          >
            {t.showProducts(resultCount)}
          </button>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
