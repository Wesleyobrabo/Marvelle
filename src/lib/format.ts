import { DEFAULT_CURRENCY, DEFAULT_LOCALE, type Locale } from './i18n/config'
import type { Money } from './shopify/types'

const formatters = new Map<string, Intl.NumberFormat>()

function formatterFor(
  currencyCode: string,
  fractionDigits: number,
  locale: Locale,
): Intl.NumberFormat {
  const intlLocale = locale === 'en' ? 'en-GB' : 'pt-PT'
  const key = `${intlLocale}:${currencyCode}:${fractionDigits}`
  const cached = formatters.get(key)
  if (cached) return cached

  const formatter = new Intl.NumberFormat(intlLocale, {
    style: 'currency',
    currency: currencyCode || DEFAULT_CURRENCY,
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: 2,
  })
  formatters.set(key, formatter)
  return formatter
}

/** Formats Storefront `Money` values in EUR (default) respecting PT-PT or EN conventions. */
export function formatMoney(money: Money, locale: Locale = DEFAULT_LOCALE): string {
  const amount = Number(money.amount)
  if (!Number.isFinite(amount)) return ''
  const currency = money.currencyCode || DEFAULT_CURRENCY
  return formatterFor(currency, Number.isInteger(amount) ? 0 : 2, locale).format(amount)
}

export function toAmount(money: Money): number {
  const amount = Number(money.amount)
  return Number.isFinite(amount) ? amount : 0
}

export function moneyFromAmount(amount: number, currencyCode: string = DEFAULT_CURRENCY): Money {
  return { amount: amount.toFixed(2), currencyCode: currencyCode || DEFAULT_CURRENCY }
}
