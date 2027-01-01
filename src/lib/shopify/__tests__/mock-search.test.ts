import { describe, expect, it } from 'vitest'
import { buildShopifySearchFallbacks, searchMockProducts } from '@/lib/shopify/mock'

describe('searchMockProducts', () => {
  it('matches popular PT-PT search terms', () => {
    expect(searchMockProducts('Sérum', 6, 'pt-PT')[0]?.handle).toBe('hydra-veil-serum')
    expect(searchMockProducts('Batom', 6, 'pt-PT')[0]?.handle).toBe('velvet-matte-lipstick')
    expect(searchMockProducts('Máscara capilar', 6, 'pt-PT')[0]?.handle).toBe('satin-hair-mask')
    expect(searchMockProducts('Creme de noite', 6, 'pt-PT')[0]?.handle).toBe('nuit-repair-cream')
  })

  it('matches accent-stripped Portuguese terms', () => {
    expect(searchMockProducts('serum', 6, 'pt-PT').some((p) => p.handle === 'hydra-veil-serum')).toBe(
      true,
    )
    expect(searchMockProducts('mascara', 6, 'pt-PT').some((p) => p.handle === 'satin-hair-mask')).toBe(
      true,
    )

    const lipsHandles = searchMockProducts('labios', 6, 'pt-PT').map((p) => p.handle)
    expect(lipsHandles).toContain('velvet-matte-lipstick')
    expect(lipsHandles).toContain('satin-lip-balm')
  })

  it('matches English queries and returns English product metadata when locale is en', () => {
    const lipstick = searchMockProducts('Lipstick', 6, 'en')
    expect(lipstick[0]?.handle).toBe('velvet-matte-lipstick')
    expect(lipstick[0]?.productType).toBe('Lips')

    const hairMask = searchMockProducts('Hair mask', 6, 'en')
    expect(hairMask[0]?.handle).toBe('satin-hair-mask')

    const nightCream = searchMockProducts('Night cream', 6, 'en')
    expect(nightCream[0]?.handle).toBe('nuit-repair-cream')
  })

  it('returns localized productType in PT-PT', () => {
    const results = searchMockProducts('Sérum', 6, 'pt-PT')
    expect(results[0]?.productType).toBe('Rosto')
  })

  it('returns an empty array for empty, whitespace-only or unmatched queries', () => {
    expect(searchMockProducts('')).toEqual([])
    expect(searchMockProducts('   ')).toEqual([])
    expect(searchMockProducts('produto-inexistente-xyz')).toEqual([])
  })

  it('respects the result limit', () => {
    const results = searchMockProducts('skincare', 2, 'en')
    expect(results).toHaveLength(2)
  })
})

describe('buildShopifySearchFallbacks', () => {
  it('generates accent-stripped and PT->EN fallbacks for live Shopify search', () => {
    expect(buildShopifySearchFallbacks('Sérum')).toContain('serum')
    expect(buildShopifySearchFallbacks('Batom')).toContain('lipstick')
    expect(buildShopifySearchFallbacks('Máscara capilar')).toContain('hair mask')
    expect(buildShopifySearchFallbacks('Creme de noite')).toContain('night cream')
  })
})
