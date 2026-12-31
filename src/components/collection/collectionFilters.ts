import {
  getCategoryLabel,
  getOptionValueLabel,
  toCanonicalCategoryKey,
  toCanonicalOptionValueKey,
} from '@/lib/i18n/catalog-pt'
import type { Locale } from '@/lib/i18n/config'
import type { Product } from '@/lib/shopify/types'

export function formatCategoryLabel(
  category: string,
  locale: Locale,
  fallback?: string,
): string {
  return getCategoryLabel(category, locale, fallback)
}

export type SortValue = 'featured' | 'price-asc' | 'price-desc' | 'name-asc'
export type FilterGroupKey = 'categories' | 'colors' | 'sizes'

export type FilterState = Record<FilterGroupKey, string[]>

export type FilterOptions = {
  categories: string[]
  colors: string[]
  sizes: string[]
  labels: Record<string, string>
}

export const EMPTY_FILTERS: FilterState = { categories: [], colors: [], sizes: [] }

export const SORT_OPTIONS: { value: SortValue; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A–Z' },
]

const COLOR_OPTION_PATTERN = /^(colou?r|shade|cor|tom|tono?)$/i
const SIZE_OPTION_PATTERN = /^(size|volume|tamanho)$/i

function unique(values: string[]): string[] {
  return Array.from(new Set(values))
}

function sizeSortValue(value: string): number {
  const match = value.match(/[\d.,]+/)
  if (!match) return Number.POSITIVE_INFINITY
  return Number(match[0].replace(',', '.'))
}

export function getSortLabel(sort: SortValue): string {
  return SORT_OPTIONS.find((option) => option.value === sort)?.label ?? 'Featured'
}

export function toCanonicalFilterKey(group: FilterGroupKey, value: string): string {
  return group === 'categories'
    ? toCanonicalCategoryKey(value)
    : toCanonicalOptionValueKey(value)
}

export function parseFilterParam(group: FilterGroupKey, raw: string | null): string[] {
  if (!raw) return []
  return unique(
    raw
      .split(',')
      .map((entry) => toCanonicalFilterKey(group, entry))
      .filter(Boolean),
  )
}

export function formatFilterValueLabel(
  group: FilterGroupKey,
  key: string,
  locale: Locale,
  fallbackLabels?: Record<string, string>,
): string {
  const fallback = fallbackLabels?.[key]
  if (group === 'categories') {
    return getCategoryLabel(key, locale, fallback)
  }
  return getOptionValueLabel(key, locale, fallback)
}

/** Collects canonical filter keys from product options so the UI adapts to any catalog. */
export function buildFilterOptions(products: Product[]): FilterOptions {
  const categories: string[] = []
  const colors: string[] = []
  const sizes: string[] = []
  const labels: Record<string, string> = {}

  for (const product of products) {
    if (product.productType) {
      const canonical = toCanonicalCategoryKey(product.productType)
      if (canonical) {
        categories.push(canonical)
        labels[canonical] ??= product.productType
      }
    }
    for (const option of product.options) {
      if (COLOR_OPTION_PATTERN.test(option.name)) {
        for (const value of option.values) {
          const canonical = toCanonicalOptionValueKey(value)
          if (canonical) {
            colors.push(canonical)
            labels[canonical] ??= value
          }
        }
      } else if (SIZE_OPTION_PATTERN.test(option.name)) {
        for (const value of option.values) {
          const canonical = toCanonicalOptionValueKey(value)
          if (canonical) {
            sizes.push(canonical)
            labels[canonical] ??= value
          }
        }
      }
    }
  }

  return {
    categories: unique(categories).sort((a, b) => a.localeCompare(b)),
    colors: unique(colors),
    sizes: unique(sizes).sort(
      (a, b) => sizeSortValue(a) - sizeSortValue(b) || a.localeCompare(b),
    ),
    labels,
  }
}

export function filterProducts(products: Product[], filters: FilterState): Product[] {
  const categoryKeys = filters.categories.map((value) => toCanonicalCategoryKey(value))
  const colorKeys = filters.colors.map((value) => toCanonicalOptionValueKey(value))
  const sizeKeys = filters.sizes.map((value) => toCanonicalOptionValueKey(value))

  return products.filter((product) => {
    if (
      categoryKeys.length > 0 &&
      !categoryKeys.includes(toCanonicalCategoryKey(product.productType))
    ) {
      return false
    }

    if (colorKeys.length === 0 && sizeKeys.length === 0) {
      return true
    }

    // Match color & size on the same available variant so customers never hit dead combinations
    return product.variants.some((variant) => {
      if (!variant.availableForSale) return false
      const colorOk =
        colorKeys.length === 0 ||
        variant.selectedOptions.some(
          (option) =>
            COLOR_OPTION_PATTERN.test(option.name) &&
            colorKeys.includes(toCanonicalOptionValueKey(option.value)),
        )
      const sizeOk =
        sizeKeys.length === 0 ||
        variant.selectedOptions.some(
          (option) =>
            SIZE_OPTION_PATTERN.test(option.name) &&
            sizeKeys.includes(toCanonicalOptionValueKey(option.value)),
        )
      return colorOk && sizeOk
    })
  })
}

export function sortProducts(products: Product[], sort: SortValue): Product[] {
  if (sort === 'featured') return products

  const sorted = [...products]
  const priceOf = (product: Product) => Number(product.priceRange.minVariantPrice.amount)

  switch (sort) {
    case 'price-asc':
      return sorted.sort((a, b) => priceOf(a) - priceOf(b))
    case 'price-desc':
      return sorted.sort((a, b) => priceOf(b) - priceOf(a))
    case 'name-asc':
      return sorted.sort((a, b) => a.title.localeCompare(b.title))
    default:
      return sorted
  }
}

export function filterAndSortProducts(
  products: Product[],
  filters: FilterState,
  sort: SortValue,
): Product[] {
  return sortProducts(filterProducts(products, filters), sort)
}

export function countActiveFilters(filters: FilterState): number {
  return filters.categories.length + filters.colors.length + filters.sizes.length
}

export function toggleValue(values: string[], value: string): string[] {
  return values.includes(value)
    ? values.filter((entry) => entry !== value)
    : [...values, value]
}
