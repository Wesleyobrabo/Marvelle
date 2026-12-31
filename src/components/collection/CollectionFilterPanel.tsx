'use client'

import { useLocale } from '@/components/i18n/LocaleProvider'
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Checkbox } from '@/components/ui/checkbox'
import { Radio, RadioGroup } from '@/components/ui/radio-group'
import type {
  FilterGroupKey,
  FilterOptions,
  FilterState,
  SortValue,
} from './collectionFilters'
import { formatCategoryLabel, SORT_OPTIONS } from './collectionFilters'

type FilterGroup = {
  key: FilterGroupKey
  label: string
  values: string[]
}

export function CollectionFilterPanel({
  options,
  filters,
  sort,
  onToggle,
  onSortChange,
}: {
  options: FilterOptions
  filters: FilterState
  sort: SortValue
  onToggle: (group: FilterGroupKey, value: string) => void
  onSortChange: (sort: SortValue) => void
}) {
  const { locale, dict } = useLocale()
  const t = dict.collection

  const groups: FilterGroup[] = [
    ...(options.categories.length > 1
      ? [{ key: 'categories' as const, label: t.groups.categories, values: options.categories }]
      : []),
    ...(options.colors.length > 0
      ? [{ key: 'colors' as const, label: t.groups.colors, values: options.colors }]
      : []),
    ...(options.sizes.length > 0
      ? [{ key: 'sizes' as const, label: t.groups.sizes, values: options.sizes }]
      : []),
  ]

  const defaultExpanded = ['sort', ...groups.map((group) => group.key)]

  return (
    <Accordion multiple defaultValue={defaultExpanded} className="flex flex-col gap-3">
      <AccordionItem value="sort" className="mv-soft-raised rounded-[22px] border-b-0 px-4 py-0.5">
        <AccordionTrigger className="py-3.5 hover:text-foreground/75">
          <span className="eyebrow flex items-center gap-2 text-foreground">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-foreground" />
            {t.sortBy}
          </span>
        </AccordionTrigger>
        <AccordionPanel className="pb-4">
          <RadioGroup
            value={sort}
            onValueChange={(value) => onSortChange(value as SortValue)}
            aria-label={t.sortBy}
          >
            {SORT_OPTIONS.map((option) => (
              <label
                key={option.value}
                className="flex min-h-11 cursor-pointer items-center gap-3 rounded-full px-2.5 text-sm text-foreground transition-colors duration-150 hover:bg-black/[0.04] active:bg-black/[0.07]"
              >
                <Radio value={option.value} />
                <span>{t.sortLabels[option.value]}</span>
              </label>
            ))}
          </RadioGroup>
        </AccordionPanel>
      </AccordionItem>

      {groups.map((group) => {
        const selectedCount = filters[group.key].length
        return (
          <AccordionItem
            key={group.key}
            value={group.key}
            className="mv-soft-raised rounded-[22px] border-b-0 px-4 py-0.5"
          >
            <AccordionTrigger className="py-3.5 hover:text-foreground/75">
              <span className="eyebrow flex items-center gap-2 text-foreground">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-foreground" />
                {group.label}
                {selectedCount > 0 && (
                  <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-foreground px-1 text-[10px] font-medium tabular-nums text-background">
                    {selectedCount}
                  </span>
                )}
              </span>
            </AccordionTrigger>
            <AccordionPanel className="pb-4">
              <ul className="flex flex-col gap-0.5">
                {group.values.map((value) => {
                  const checked = filters[group.key].includes(value)
                  return (
                    <li key={value}>
                      <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-full px-2.5 text-sm text-foreground transition-colors duration-150 hover:bg-black/[0.04] active:bg-black/[0.07]">
                        <Checkbox
                          checked={checked}
                          onCheckedChange={() => onToggle(group.key, value)}
                        />
                        <span>
                          {group.key === 'categories'
                            ? formatCategoryLabel(value, locale)
                            : value}
                        </span>
                      </label>
                    </li>
                  )
                })}
              </ul>
            </AccordionPanel>
          </AccordionItem>
        )
      })}
    </Accordion>
  )
}
