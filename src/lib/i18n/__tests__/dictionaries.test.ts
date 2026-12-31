import { describe, expect, it } from 'vitest'
import { dictionaries, getDictionary } from '@/lib/i18n/dictionaries'

function collectShape(value: unknown, prefix = ''): Record<string, string> {
  if (Array.isArray(value)) {
    const out: Record<string, string> = { [prefix]: `array(${value.length})` }
    value.forEach((item, index) => {
      Object.assign(out, collectShape(item, `${prefix}[${index}]`))
    })
    return out
  }

  if (value !== null && typeof value === 'object') {
    const out: Record<string, string> = {}
    for (const [key, nested] of Object.entries(value)) {
      const nextPath = prefix ? `${prefix}.${key}` : key
      Object.assign(out, collectShape(nested, nextPath))
    }
    return out
  }

  return { [prefix]: typeof value }
}

describe('i18n dictionaries', () => {
  it('maintains full recursive key and value-type parity between pt-PT and en', () => {
    const ptShape = collectShape(dictionaries['pt-PT'])
    const enShape = collectShape(dictionaries.en)

    expect(Object.keys(ptShape).sort()).toEqual(Object.keys(enShape).sort())
    expect(ptShape).toEqual(enShape)
  })

  it('returns the expected dictionary from getDictionary', () => {
    expect(getDictionary('pt-PT')).toBe(dictionaries['pt-PT'])
    expect(getDictionary('en')).toBe(dictionaries.en)
  })

  it('handles singular and plural forms correctly in pt-PT', () => {
    const pt = dictionaries['pt-PT']

    expect(pt.nav.openBagAria(0)).toBe('Abrir saco, 0 artigos')
    expect(pt.nav.openBagAria(1)).toBe('Abrir saco, 1 artigo')
    expect(pt.nav.openBagAria(3)).toBe('Abrir saco, 3 artigos')

    expect(pt.search.resultsCount(0)).toBe('0 resultados')
    expect(pt.search.resultsCount(1)).toBe('1 resultado')
    expect(pt.search.resultsCount(4)).toBe('4 resultados')

    expect(pt.collection.productCount(0)).toBe('0 produtos')
    expect(pt.collection.productCount(1)).toBe('1 produto')
    expect(pt.collection.productCount(8)).toBe('8 produtos')

    expect(pt.collection.showProducts(1)).toBe('Mostrar 1 produto')
    expect(pt.collection.showProducts(2)).toBe('Mostrar 2 produtos')
    expect(pt.collection.showingOf(3, 10)).toBe('A mostrar 3 de 10')
    expect(pt.cart.bagTitle(2)).toBe('Saco (2)')
  })

  it('handles singular and plural forms correctly in en', () => {
    const en = dictionaries.en

    expect(en.nav.openBagAria(0)).toBe('Open bag, 0 items')
    expect(en.nav.openBagAria(1)).toBe('Open bag, 1 item')
    expect(en.nav.openBagAria(3)).toBe('Open bag, 3 items')

    expect(en.search.resultsCount(0)).toBe('0 results')
    expect(en.search.resultsCount(1)).toBe('1 result')
    expect(en.search.resultsCount(4)).toBe('4 results')

    expect(en.collection.productCount(0)).toBe('0 products')
    expect(en.collection.productCount(1)).toBe('1 product')
    expect(en.collection.productCount(8)).toBe('8 products')

    expect(en.collection.showProducts(1)).toBe('Show 1 product')
    expect(en.collection.showProducts(2)).toBe('Show 2 products')
    expect(en.collection.showingOf(3, 10)).toBe('Showing 3 of 10')
    expect(en.cart.bagTitle(2)).toBe('Bag (2)')
  })
})
