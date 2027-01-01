import { describe, expect, it } from 'vitest'
import { isValidPortugueseNif, normalizePortugueseNif } from '../nif'

describe('Portuguese NIF validation', () => {
  it('normalizes PT prefix and spaces', () => {
    expect(normalizePortugueseNif('PT 501 964 843')).toBe('501964843')
    expect(normalizePortugueseNif('pt234-567-890')).toBe('234567890')
    expect(normalizePortugueseNif('  ')).toBe('')
  })

  it('accepts valid Portuguese NIFs across entity types', () => {
    // Publicly known valid check-digit NIFs (PT company / personal / non-resident)
    expect(isValidPortugueseNif('501964843')).toBe(true)
    expect(isValidPortugueseNif('PT501964843')).toBe(true)
    expect(isValidPortugueseNif('123456789')).toBe(true)
    expect(isValidPortugueseNif('450000001')).toBe(true)
  })

  it('rejects invalid check digits, lengths, and prefixes', () => {
    expect(isValidPortugueseNif('')).toBe(false)
    expect(isValidPortugueseNif('12345678')).toBe(false)
    expect(isValidPortugueseNif('1234567890')).toBe(false)
    expect(isValidPortugueseNif('123456780')).toBe(false)
    expect(isValidPortugueseNif('000000000')).toBe(false)
    expect(isValidPortugueseNif('401234567')).toBe(false)
  })
})
