import type { Locale } from '@/lib/i18n/config'
import type { Product } from '@/lib/shopify/types'

const CATEGORY_PT_LABELS: Record<string, string> = {
  skincare: 'Rosto',
  hair: 'Cabelo',
  makeup: 'Maquilhagem',
  lips: 'Lábios',
}

export function formatCategoryLabel(category: string, locale: Locale): string {
  if (locale === 'en') return category
  const key = category
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
  return CATEGORY_PT_LABELS[key] ?? category
}

export type SortValue = 'featured' | 'price-asc' | 'price-desc' | 'name-asc'
export type FilterGroupKey = 'categories' | 'colors' | 'sizes'

export type FilterState = Record<FilterGroupKey, string[]>

export type FilterOptions = {
  categories: string[]
  colors: string[]
  sizes: string[]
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

/** Collects filter values from product options so the UI adapts to any catalog. */
export function buildFilterOptions(products: Product[]): FilterOptions {
  const categories: string[] = []
  const colors: string[] = []
  const sizes: string[] = []

  for (const product of products) {
    if (product.productType) categories.push(product.productType)
    for (const option of product.options) {
      if (COLOR_OPTION_PATTERN.test(option.name)) colors.push(...option.values)
      else if (SIZE_OPTION_PATTERN.test(option.name)) sizes.push(...option.values)
    }
  }

  return {
    categories: unique(categories).sort((a, b) => a.localeCompare(b)),
    colors: unique(colors),
    sizes: unique(sizes).sort(
      (a, b) => sizeSortValue(a) - sizeSortValue(b) || a.localeCompare(b),
    ),
  }
}

export function filterProducts(products: Product[], filters: FilterState): Product[] {
  return products.filter((product) => {
    if (
      filters.categories.length > 0 &&
      !filters.categories.includes(product.productType)
    ) {
      return false
    }

    if (filters.colors.length === 0 && filters.sizes.length === 0) {
      return true
    }

    // Match color & size on the same available variant so customers never hit dead combinations
    return product.variants.some((variant) => {
      if (!variant.availableForSale) return false
      const colorOk =
        filters.colors.length === 0 ||
        variant.selectedOptions.some(
          (option) =>
            COLOR_OPTION_PATTERN.test(option.name) && filters.colors.includes(option.value),
        )
      const sizeOk =
        filters.sizes.length === 0 ||
        variant.selectedOptions.some(
          (option) =>
            SIZE_OPTION_PATTERN.test(option.name) && filters.sizes.includes(option.value),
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
