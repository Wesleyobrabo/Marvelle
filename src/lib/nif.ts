/**
 * Portuguese NIF (Número de Identificação Fiscal) normalization and
 * official Modulo 11 check-digit validation.
 */

const VALID_SINGLE_PREFIXES = new Set(['1', '2', '3', '5', '6', '8'])
const VALID_DOUBLE_PREFIXES = new Set([
  '45',
  '70',
  '71',
  '72',
  '74',
  '75',
  '77',
  '78',
  '79',
  '90',
  '91',
  '98',
  '99',
])

/** Strips optional "PT" prefix, whitespace and punctuation, returning digits only. */
export function normalizePortugueseNif(raw: string): string {
  return raw.trim().replace(/^pt/i, '').replace(/\D+/g, '')
}

/** Validates a 9-digit Portuguese NIF using the official Modulo 11 check digit. */
export function isValidPortugueseNif(raw: string): boolean {
  const digits = normalizePortugueseNif(raw)
  if (digits.length !== 9) return false

  const first = digits[0]
  const firstTwo = digits.slice(0, 2)
  if (!VALID_SINGLE_PREFIXES.has(first) && !VALID_DOUBLE_PREFIXES.has(firstTwo)) {
    return false
  }

  let sum = 0
  for (let i = 0; i < 8; i += 1) {
    sum += Number(digits[i]) * (9 - i)
  }

  const remainder = sum % 11
  const expectedCheckDigit = remainder < 2 ? 0 : 11 - remainder
  return Number(digits[8]) === expectedCheckDigit
}
