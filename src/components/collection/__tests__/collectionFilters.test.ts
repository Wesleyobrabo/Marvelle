import { describe, expect, it } from 'vitest'
import {
  buildFilterOptions,
  countActiveFilters,
  EMPTY_FILTERS,
  filterProducts,
  sortProducts,
  toggleValue,
} from '@/components/collection/collectionFilters'
import { localizeProduct } from '@/lib/i18n/catalog-pt'
import { mockProducts } from '@/lib/shopify/mock'
import type { Product } from '@/lib/shopify/types'

function createDualOptionProduct(): Product {
  return {
    id: 'gid://marvelle/Product/dual-edition-palette',
    handle: 'dual-edition-palette',
    title: 'Dual Edition Palette',
    vendor: 'Marvelle',
    description: 'Multi-option test product',
    productType: 'Makeup',
    tags: [],
    availableForSale: true,
    featuredImage: null,
    images: [],
    options: [
      { id: 'opt-color', name: 'Color', values: ['Rouge 01', 'Nude 02'] },
      { id: 'opt-size', name: 'Size', values: ['30 ml', '50 ml'] },
    ],
    variants: [
      {
        id: 'var-rouge-30',
        title: 'Rouge 01 / 30 ml',
        availableForSale: true,
        selectedOptions: [
          { name: 'Color', value: 'Rouge 01' },
          { name: 'Size', value: '30 ml' },
        ],
        price: { amount: '40.00', currencyCode: 'EUR' },
        compareAtPrice: null,
        image: null,
      },
      {
        id: 'var-nude-50',
        title: 'Nude 02 / 50 ml',
        availableForSale: true,
        selectedOptions: [
          { name: 'Color', value: 'Nude 02' },
          { name: 'Size', value: '50 ml' },
        ],
        price: { amount: '55.00', currencyCode: 'EUR' },
        compareAtPrice: null,
        image: null,
      },
      {
        id: 'var-rouge-50-soldout',
        title: 'Rouge 01 / 50 ml',
        availableForSale: false,
        selectedOptions: [
          { name: 'Color', value: 'Rouge 01' },
          { name: 'Size', value: '50 ml' },
        ],
        price: { amount: '55.00', currencyCode: 'EUR' },
        compareAtPrice: null,
        image: null,
      },
    ],
    priceRange: {
      minVariantPrice: { amount: '40.00', currencyCode: 'EUR' },
      maxVariantPrice: { amount: '55.00', currencyCode: 'EUR' },
    },
  }
}

describe('collectionFilters', () => {
  describe('buildFilterOptions', () => {
    it('extracts sorted canonical categories, unique colors and numerically sorted sizes', () => {
      const options = buildFilterOptions(mockProducts)

      expect(options.categories).toEqual(['hair', 'lips', 'makeup', 'skincare'])
      expect(options.sizes).toEqual(['15-ml', '30-ml', '50-ml', '100-ml', '200-ml', '400-ml'])
      expect(options.colors).toContain('rouge-01')
      expect(options.colors).toContain('01-light')
      expect(options.colors).toContain('translucent')
      expect(options.colors).toContain('rose-tint')
      expect(new Set(options.colors).size).toBe(options.colors.length)
      expect(options.labels['30-ml']).toBe('30 ml')
    })

    it('produces the exact same canonical keys for PT-PT localized products', () => {
      const ptProducts = mockProducts.map((product) => localizeProduct(product, 'pt-PT'))
      const enOptions = buildFilterOptions(mockProducts)
      const ptOptions = buildFilterOptions(ptProducts)

      expect(ptOptions.categories).toEqual(enOptions.categories)
      expect(ptOptions.colors).toEqual(enOptions.colors)
      expect(ptOptions.sizes).toEqual(enOptions.sizes)
    })
  })

  describe('filterProducts', () => {
    it('returns all products when no filters are active', () => {
      expect(filterProducts(mockProducts, EMPTY_FILTERS)).toHaveLength(mockProducts.length)
    })

    it('matches categories using canonical keys regardless of EN or PT-PT labels', () => {
      const ptProducts = mockProducts.map((product) => localizeProduct(product, 'pt-PT'))

      const byCanonical = filterProducts(ptProducts, {
        categories: ['skincare'],
        colors: [],
        sizes: [],
      })
      const byLocalized = filterProducts(mockProducts, {
        categories: ['Rosto'],
        colors: [],
        sizes: [],
      })

      expect(byCanonical.map((p) => p.handle)).toEqual(byLocalized.map((p) => p.handle))
      expect(byCanonical.length).toBe(4)
    })

    it('excludes products whose only matching color variant is sold out', () => {
      const results = filterProducts(mockProducts, {
        categories: [],
        colors: ['berry-04'],
        sizes: [],
      })

      expect(results).toEqual([])
    })

    it('requires color and size to match on the same available variant', () => {
      const product = createDualOptionProduct()

      // Available combination: Rouge 01 + 30 ml
      expect(
        filterProducts([product], {
          categories: [],
          colors: ['rouge-01'],
          sizes: ['30-ml'],
        }),
      ).toHaveLength(1)

      // Available combination: Nude 02 + 50 ml
      expect(
        filterProducts([product], {
          categories: [],
          colors: ['nude-02'],
          sizes: ['50-ml'],
        }),
      ).toHaveLength(1)

      // Sold-out combination: Rouge 01 + 50 ml (even though both values exist on other variants)
      expect(
        filterProducts([product], {
          categories: [],
          colors: ['rouge-01'],
          sizes: ['50-ml'],
        }),
      ).toHaveLength(0)

      // Non-existent combination: Nude 02 + 30 ml
      expect(
        filterProducts([product], {
          categories: [],
          colors: ['nude-02'],
          sizes: ['30-ml'],
        }),
      ).toHaveLength(0)
    })
  })

  describe('sortProducts', () => {
    it('returns the original order for featured sort', () => {
      const sorted = sortProducts(mockProducts, 'featured')
      expect(sorted).toBe(mockProducts)
    })

    it('sorts by price ascending without mutating the input array', () => {
      const originalHandles = mockProducts.map((p) => p.handle)
      const sorted = sortProducts(mockProducts, 'price-asc')

      const prices = sorted.map((p) => Number(p.priceRange.minVariantPrice.amount))
      expect(prices).toEqual([...prices].sort((a, b) => a - b))
      expect(mockProducts.map((p) => p.handle)).toEqual(originalHandles)
    })

    it('sorts by price descending', () => {
      const sorted = sortProducts(mockProducts, 'price-desc')
      const prices = sorted.map((p) => Number(p.priceRange.minVariantPrice.amount))
      expect(prices).toEqual([...prices].sort((a, b) => b - a))
    })

    it('sorts alphabetically by title for name-asc', () => {
      const sorted = sortProducts(mockProducts, 'name-asc')
      const titles = sorted.map((p) => p.title)
      expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b)))
    })
  })

  describe('countActiveFilters', () => {
    it('returns 0 for empty filters and sums across all groups', () => {
      expect(countActiveFilters(EMPTY_FILTERS)).toBe(0)
      expect(
        countActiveFilters({
          categories: ['skincare', 'lips'],
          colors: ['rouge-01'],
          sizes: ['30-ml', '50-ml'],
        }),
      ).toBe(5)
    })
  })

  describe('toggleValue', () => {
    it('adds a value when absent and removes it when present without mutating input', () => {
      const initial = ['skincare']
      const added = toggleValue(initial, 'lips')
      expect(added).toEqual(['skincare', 'lips'])
      expect(initial).toEqual(['skincare'])

      const removed = toggleValue(added, 'skincare')
      expect(removed).toEqual(['lips'])
    })
  })
})
