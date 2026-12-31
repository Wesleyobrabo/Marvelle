import { describe, expect, it } from 'vitest'
import { formatMoney, moneyFromAmount, toAmount } from '@/lib/format'

describe('format helpers', () => {
  describe('formatMoney', () => {
    it('formats integer EUR amounts without decimals in PT-PT and EN', () => {
      const pt = formatMoney({ amount: '68.00', currencyCode: 'EUR' }, 'pt-PT')
      const en = formatMoney({ amount: '68.00', currencyCode: 'EUR' }, 'en')

      expect(pt).toContain('68')
      expect(pt).toContain('€')
      expect(pt).not.toMatch(/[.,]00/)

      expect(en).toBe('€68')
    })

    it('formats decimal EUR amounts with 2 fraction digits respecting locale separators', () => {
      const pt = formatMoney({ amount: '68.5', currencyCode: 'EUR' }, 'pt-PT')
      const en = formatMoney({ amount: '68.5', currencyCode: 'EUR' }, 'en')

      expect(pt).toContain('68,50')
      expect(pt).toContain('€')
      expect(en).toBe('€68.50')
    })

    it('defaults to PT-PT locale and falls back to EUR when currencyCode is empty', () => {
      const defaultFormatted = formatMoney({ amount: '42.90', currencyCode: '' })
      expect(defaultFormatted).toContain('42,90')
      expect(defaultFormatted).toContain('€')
    })

    it('returns an empty string for non-finite amounts', () => {
      expect(formatMoney({ amount: 'not-a-number', currencyCode: 'EUR' })).toBe('')
      expect(formatMoney({ amount: 'Infinity', currencyCode: 'EUR' })).toBe('')
    })
  })

  describe('toAmount', () => {
    it('parses numeric strings and returns 0 for non-finite values', () => {
      expect(toAmount({ amount: '36.50', currencyCode: 'EUR' })).toBe(36.5)
      expect(toAmount({ amount: '0', currencyCode: 'EUR' })).toBe(0)
      expect(toAmount({ amount: 'NaN', currencyCode: 'EUR' })).toBe(0)
      expect(toAmount({ amount: 'abc', currencyCode: 'EUR' })).toBe(0)
    })
  })

  describe('moneyFromAmount', () => {
    it('creates a Money object with 2 decimal places and default EUR currency', () => {
      expect(moneyFromAmount(68)).toEqual({ amount: '68.00', currencyCode: 'EUR' })
      expect(moneyFromAmount(36.5, 'GBP')).toEqual({ amount: '36.50', currencyCode: 'GBP' })
      expect(moneyFromAmount(12.345, '')).toEqual({ amount: '12.35', currencyCode: 'EUR' })
    })
  })
})
