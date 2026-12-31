import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import {
  isUrlLocale,
  type Locale,
  type UrlLocale,
  urlLocaleToLocale,
  withLocalePath,
} from '@/lib/i18n/config'
import { getSiteUrl } from '@/lib/site-url'

export function resolveRouteLocale(rawLocale: string): {
  urlLocale: UrlLocale
  locale: Locale
} {
  if (!isUrlLocale(rawLocale)) {
    notFound()
  }
  return {
    urlLocale: rawLocale,
    locale: urlLocaleToLocale(rawLocale),
  }
}

export function buildLocalizedAlternates(
  path: string,
  locale: Locale,
): NonNullable<Metadata['alternates']> {
  const siteUrl = getSiteUrl().replace(/\/$/, '')
  const ptUrl = `${siteUrl}${withLocalePath(path, 'pt-PT')}`
  const enUrl = `${siteUrl}${withLocalePath(path, 'en')}`
  const canonical = locale === 'en' ? enUrl : ptUrl

  return {
    canonical,
    languages: {
      'pt-PT': ptUrl,
      en: enUrl,
      'x-default': ptUrl,
    },
  }
}
