export type Locale = 'pt-PT' | 'en'

export const DEFAULT_LOCALE: Locale = 'pt-PT'
export const DEFAULT_CURRENCY = 'EUR'
export const LOCALE_COOKIE = 'marvelle_locale'
export const SUPPORTED_LOCALES: readonly Locale[] = ['pt-PT', 'en'] as const

export const URL_LOCALES = ['pt', 'en'] as const
export type UrlLocale = (typeof URL_LOCALES)[number]

export function isUrlLocale(value: string): value is UrlLocale {
  return (URL_LOCALES as readonly string[]).includes(value)
}

export function urlLocaleToLocale(value: UrlLocale): Locale {
  return value === 'en' ? 'en' : 'pt-PT'
}

export function localeToUrlLocale(locale: Locale): UrlLocale {
  return locale === 'en' ? 'en' : 'pt'
}

const EXTERNAL_OR_ANCHOR_RE = /^(?:https?:|mailto:|tel:|#|\/\/|javascript:)/i
const LOCALE_PREFIX_RE = /^\/(?:pt|en)(?=\/|\?|#|$)/

export function withLocalePath(path: string, locale: Locale): string {
  if (!path) return `/${localeToUrlLocale(locale)}`
  if (EXTERNAL_OR_ANCHOR_RE.test(path)) return path

  const prefix = localeToUrlLocale(locale)
  const normalized = path.startsWith('/') ? path : `/${path}`
  const stripped = normalized.replace(LOCALE_PREFIX_RE, '')

  if (!stripped || stripped === '/') {
    return `/${prefix}`
  }
  if (stripped.startsWith('?') || stripped.startsWith('#')) {
    return `/${prefix}${stripped}`
  }
  return `/${prefix}${stripped}`
}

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
