export type Locale = 'pt-PT' | 'en'

export const DEFAULT_LOCALE: Locale = 'pt-PT'
export const DEFAULT_CURRENCY = 'EUR'
export const LOCALE_COOKIE = 'marvelle_locale'
export const SUPPORTED_LOCALES: readonly Locale[] = ['pt-PT', 'en'] as const

export function parseLocale(value?: string | null): Locale {
  if (!value) return DEFAULT_LOCALE
  const normalized = value.trim().toLowerCase()
  if (normalized === 'en' || normalized.startsWith('en-')) return 'en'
  return 'pt-PT'
}

export function toShopifyLanguage(locale: Locale): 'PT' | 'EN' {
  return locale === 'en' ? 'EN' : 'PT'
}

export function toHtmlLang(locale: Locale): 'pt-PT' | 'en-GB' {
  return locale === 'en' ? 'en-GB' : 'pt-PT'
}

export function toOgLocale(locale: Locale): 'pt_PT' | 'en_GB' {
  return locale === 'en' ? 'en_GB' : 'pt_PT'
}
