import type { MetadataRoute } from 'next'
import { getProducts } from '@/lib/shopify/queries'
import { getSiteUrl } from '@/lib/site-url'

const STATIC_ROUTES = [
  { path: '', priority: 1.0, changeFrequency: 'daily' as const },
  { path: '/collection/all', priority: 0.9, changeFrequency: 'daily' as const },
  { path: '/collection/new', priority: 0.85, changeFrequency: 'daily' as const },
  { path: '/collection/best-sellers', priority: 0.85, changeFrequency: 'weekly' as const },
  { path: '/collection/skincare', priority: 0.8, changeFrequency: 'weekly' as const },
  { path: '/collection/hair', priority: 0.8, changeFrequency: 'weekly' as const },
  { path: '/collection/makeup', priority: 0.8, changeFrequency: 'weekly' as const },
  { path: '/collection/lips', priority: 0.8, changeFrequency: 'weekly' as const },
  { path: '/client-care', priority: 0.6, changeFrequency: 'monthly' as const },
  { path: '/legal/privacy-policy', priority: 0.3, changeFrequency: 'yearly' as const },
  { path: '/legal/refund-policy', priority: 0.3, changeFrequency: 'yearly' as const },
  { path: '/legal/terms-of-service', priority: 0.3, changeFrequency: 'yearly' as const },
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl()
  const now = new Date()
  const products = await getProducts({ first: 100 })

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${siteUrl}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))

  const productEntries: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${siteUrl}/product/${product.handle}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }))

  return [...staticEntries, ...productEntries]
}
