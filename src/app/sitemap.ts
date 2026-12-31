import type { MetadataRoute } from 'next'
import { URL_LOCALES } from '@/lib/i18n/config'
import { LAST_UPDATED_ISO } from '@/lib/legal/policies'
import {
  getAllCollectionSitemapEntries,
  getAllProductSitemapEntries,
} from '@/lib/shopify/queries'
import { getSiteUrl } from '@/lib/site-url'

const STATIC_ROUTES = [
  { path: '', priority: 1.0, changeFrequency: 'daily' as const },
  { path: '/client-care', priority: 0.6, changeFrequency: 'monthly' as const },
]

const LEGAL_ROUTES = [
  '/legal/privacy-policy',
  '/legal/refund-policy',
  '/legal/terms-of-service',
] as const

const COLLECTION_PRIORITY: Record<string, { priority: number; changeFrequency: 'daily' | 'weekly' }> = {
  all: { priority: 0.9, changeFrequency: 'daily' },
  new: { priority: 0.85, changeFrequency: 'daily' },
  'best-sellers': { priority: 0.85, changeFrequency: 'weekly' },
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl().replace(/\/$/, '')
  const now = new Date()
  const legalLastModified = new Date(LAST_UPDATED_ISO)

  const [products, collections] = await Promise.all([
    getAllProductSitemapEntries(),
    getAllCollectionSitemapEntries(),
  ])

  const buildAlternates = (path: string) => ({
    languages: {
      'pt-PT': `${siteUrl}/pt${path}`,
      en: `${siteUrl}/en${path}`,
      'x-default': `${siteUrl}/pt${path}`,
    },
  })

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.flatMap((route) =>
    URL_LOCALES.map((urlLocale) => ({
      url: `${siteUrl}/${urlLocale}${route.path}`,
      lastModified: now,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
      alternates: buildAlternates(route.path),
    })),
  )

  const legalEntries: MetadataRoute.Sitemap = LEGAL_ROUTES.flatMap((path) =>
    URL_LOCALES.map((urlLocale) => ({
      url: `${siteUrl}/${urlLocale}${path}`,
      lastModified: legalLastModified,
      changeFrequency: 'yearly' as const,
      priority: 0.3,
      alternates: buildAlternates(path),
    })),
  )

  const seenCollections = new Set<string>()
  const normalizedCollections = [
    ...collections,
    ...(collections.some((c) => c.handle === 'all')
      ? []
      : [{ handle: 'all', updatedAt: now.toISOString() }]),
  ].filter((entry) => {
    if (!entry.handle || seenCollections.has(entry.handle)) return false
    seenCollections.add(entry.handle)
    return true
  })

  const collectionEntries: MetadataRoute.Sitemap = normalizedCollections.flatMap((collection) => {
    const path = `/collection/${collection.handle}`
    const meta = COLLECTION_PRIORITY[collection.handle] ?? {
      priority: 0.8,
      changeFrequency: 'weekly' as const,
    }
    const lastModified = collection.updatedAt ? new Date(collection.updatedAt) : now
    return URL_LOCALES.map((urlLocale) => ({
      url: `${siteUrl}/${urlLocale}${path}`,
      lastModified,
      changeFrequency: meta.changeFrequency,
      priority: meta.priority,
      alternates: buildAlternates(path),
    }))
  })

  const productEntries: MetadataRoute.Sitemap = products.flatMap((product) => {
    const path = `/product/${product.handle}`
    const lastModified = product.updatedAt ? new Date(product.updatedAt) : now
    return URL_LOCALES.map((urlLocale) => ({
      url: `${siteUrl}/${urlLocale}${path}`,
      lastModified,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
      alternates: buildAlternates(path),
    }))
  })

  return [...staticEntries, ...collectionEntries, ...productEntries, ...legalEntries]
}
