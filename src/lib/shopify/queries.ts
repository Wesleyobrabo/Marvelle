import { cache } from 'react'
import { DEFAULT_LOCALE, toShopifyLanguage, type Locale } from '@/lib/i18n/config'
import { localizeCollection, localizeProduct } from '@/lib/i18n/catalog-pt'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { isShopifyConfigured, normalizeProduct, shopifyFetch, type RawProduct } from './client'
import {
  buildShopifySearchFallbacks,
  getMockCollectionByHandle,
  getMockCollectionHandles,
  getMockProductByHandle,
  getMockProductHandles,
  getMockProducts,
  searchMockProducts,
} from './mock'
import type { Collection, Product } from './types'

/* -------------------------------------------------------------------------- */
/* GraphQL documents                                                          */
/* -------------------------------------------------------------------------- */

const MONEY_FRAGMENT = `
fragment MoneyFields on MoneyV2 {
  amount
  currencyCode
}
`

const IMAGE_FRAGMENT = `
fragment ProductImageFields on Image {
  url
  altText
  width
  height
}
`

const VARIANT_FRAGMENT = `
fragment ProductVariantFields on ProductVariant {
  id
  title
  availableForSale
  selectedOptions {
    name
    value
  }
  price {
    ...MoneyFields
  }
  compareAtPrice {
    ...MoneyFields
  }
  image {
    ...ProductImageFields
  }
}
`

const PRODUCT_FRAGMENT = `
fragment ProductFields on Product {
  id
  handle
  title
  vendor
  description
  productType
  tags
  availableForSale
  featuredImage {
    ...ProductImageFields
  }
  images(first: 10) {
    nodes {
      ...ProductImageFields
    }
  }
  options {
    id
    name
    values
  }
  variants(first: 100) {
    nodes {
      ...ProductVariantFields
    }
  }
  priceRange {
    minVariantPrice {
      ...MoneyFields
    }
    maxVariantPrice {
      ...MoneyFields
    }
  }
}
`

const CATALOG_FRAGMENTS = [MONEY_FRAGMENT, IMAGE_FRAGMENT, VARIANT_FRAGMENT, PRODUCT_FRAGMENT].join(
  '\n',
)

export const PRODUCTS_QUERY = `
query Products($first: Int!, $query: String, $sortKey: ProductSortKeys, $reverse: Boolean, $language: LanguageCode!) @inContext(language: $language, country: PT) {
  products(first: $first, query: $query, sortKey: $sortKey, reverse: $reverse) {
    nodes {
      ...ProductFields
    }
  }
}
${CATALOG_FRAGMENTS}
`

export const COLLECTION_QUERY = `
query CollectionByHandle($handle: String!, $first: Int!, $language: LanguageCode!) @inContext(language: $language, country: PT) {
  collection(handle: $handle) {
    id
    handle
    title
    description
    products(first: $first) {
      nodes {
        ...ProductFields
      }
    }
  }
}
${CATALOG_FRAGMENTS}
`

export const PRODUCT_QUERY = `
query ProductByHandle($handle: String!, $language: LanguageCode!) @inContext(language: $language, country: PT) {
  product(handle: $handle) {
    ...ProductFields
  }
}
${CATALOG_FRAGMENTS}
`

export const SEARCH_QUERY = `
query SearchProducts($query: String!, $first: Int!, $language: LanguageCode!) @inContext(language: $language, country: PT) {
  predictiveSearch(query: $query, limit: $first, types: [PRODUCT], unavailableProducts: HIDE) {
    products {
      ...ProductFields
    }
  }
}
${CATALOG_FRAGMENTS}
`

const SITEMAP_PRODUCTS_QUERY = `
query SitemapProducts($first: Int!, $after: String) {
  products(first: $first, after: $after) {
    nodes {
      handle
      updatedAt
    }
    pageInfo {
      hasNextPage
      endCursor
    }
  }
}
`

const SITEMAP_COLLECTIONS_QUERY = `
query SitemapCollections($first: Int!, $after: String) {
  collections(first: $first, after: $after) {
    nodes {
      handle
      updatedAt
    }
    pageInfo {
      hasNextPage
      endCursor
    }
  }
}
`

/* -------------------------------------------------------------------------- */
/* Reads (with automatic mock fallback)                                       */
/* -------------------------------------------------------------------------- */

export type ProductSortKey = 'BEST_SELLING' | 'CREATED_AT' | 'PRICE' | 'TITLE' | 'RELEVANCE'

function shouldFallbackToMockOnError(): boolean {
  return !(isShopifyConfigured() && process.env.NODE_ENV === 'production')
}

type RawCollection = {
  id: string
  handle: string
  title: string
  description: string
  products: { nodes: RawProduct[] }
}

export async function getProducts(
  options: { first?: number; query?: string; sortKey?: ProductSortKey; locale?: Locale } = {},
): Promise<Product[]> {
  const { first = 12, query, sortKey = 'BEST_SELLING', locale = DEFAULT_LOCALE } = options

  if (!isShopifyConfigured()) {
    return getMockProducts(first).map((product) => localizeProduct(product, locale))
  }

  try {
    const data = await shopifyFetch<{ products: { nodes: RawProduct[] } }>({
      query: PRODUCTS_QUERY,
      variables: { first, query: query ?? null, sortKey, language: toShopifyLanguage(locale) },
      tags: ['products'],
    })
    return data.products.nodes.map((node) => localizeProduct(normalizeProduct(node), locale))
  } catch (error) {
    if (!shouldFallbackToMockOnError()) {
      console.error('[shopify] getProducts failed in production — returning empty list.', error)
      return []
    }
    console.error('[shopify] getProducts failed — falling back to the mock catalog.', error)
    return getMockProducts(first).map((product) => localizeProduct(product, locale))
  }
}

const getCollectionByHandleCached = cache(
  async (handle: string, first: number, locale: Locale): Promise<Collection | null> => {
    const dict = getDictionary(locale)

    if (!isShopifyConfigured()) {
      const mockCollection = getMockCollectionByHandle(handle)
      return mockCollection ? localizeCollection(mockCollection, locale) : null
    }

    try {
      const data = await shopifyFetch<{ collection: RawCollection | null }>({
        query: COLLECTION_QUERY,
        variables: { handle, first, language: toShopifyLanguage(locale) },
        tags: ['collections', 'products'],
      })

      if (data.collection) {
        return localizeCollection(
          {
            id: data.collection.id,
            handle: data.collection.handle,
            title: data.collection.title,
            description: data.collection.description,
            products: data.collection.products.nodes.map(normalizeProduct),
          },
          locale,
        )
      }

      // "Shop All" can map to the full product feed when no such collection exists.
      if (handle === 'all') {
        const products = await getProducts({ first, locale })
        return {
          id: 'gid://shopify/Collection/all',
          handle: 'all',
          title: dict.collection.allTitle,
          description: dict.collection.allDescription,
          products,
        }
      }

      return null
    } catch (error) {
      if (!shouldFallbackToMockOnError()) {
        console.error(
          `[shopify] getCollectionByHandle("${handle}") failed in production — returning null.`,
          error,
        )
        return null
      }
      console.error(
        `[shopify] getCollectionByHandle("${handle}") failed — falling back to the mock catalog.`,
        error,
      )
      const mockCollection = getMockCollectionByHandle(handle)
      return mockCollection ? localizeCollection(mockCollection, locale) : null
    }
  },
)

export async function getCollectionByHandle(
  handle: string,
  options: { first?: number; locale?: Locale } = {},
): Promise<Collection | null> {
  const locale = options.locale ?? DEFAULT_LOCALE
  const first = options.first ?? 100
  return getCollectionByHandleCached(handle, first, locale)
}

export const getProductByHandle = cache(
  async (handle: string, locale: Locale = DEFAULT_LOCALE): Promise<Product | null> => {
    if (!isShopifyConfigured()) {
      const mockProduct = getMockProductByHandle(handle)
      return mockProduct ? localizeProduct(mockProduct, locale) : null
    }

    try {
      const data = await shopifyFetch<{ product: RawProduct | null }>({
        query: PRODUCT_QUERY,
        variables: { handle, language: toShopifyLanguage(locale) },
        tags: ['products'],
      })
      return data.product ? localizeProduct(normalizeProduct(data.product), locale) : null
    } catch (error) {
      if (!shouldFallbackToMockOnError()) {
        console.error(
          `[shopify] getProductByHandle("${handle}") failed in production — returning null.`,
          error,
        )
        return null
      }
      console.error(
        `[shopify] getProductByHandle("${handle}") failed — falling back to the mock catalog.`,
        error,
      )
      const mockProduct = getMockProductByHandle(handle)
      return mockProduct ? localizeProduct(mockProduct, locale) : null
    }
  },
)

export async function searchProducts(
  query: string,
  limit = 6,
  locale: Locale = DEFAULT_LOCALE,
): Promise<Product[]> {
  const normalized = query.trim()
  if (!normalized) return []

  if (!isShopifyConfigured()) {
    return searchMockProducts(normalized, limit, locale)
  }

  try {
    // Shopify Storefront predictiveSearch rejects limit > 10 with a GraphQL error.
    const predictiveLimit = Math.min(Math.max(Math.trunc(limit), 1), 10)
    const runPredictiveSearch = async (searchTerm: string) => {
      const data = await shopifyFetch<{ predictiveSearch: { products: RawProduct[] } }>({
        query: SEARCH_QUERY,
        variables: { query: searchTerm, first: predictiveLimit, language: toShopifyLanguage(locale) },
        tags: ['products'],
        revalidate: 60,
      })
      return data.predictiveSearch.products
    }

    let rawProducts = await runPredictiveSearch(normalized)

    if (rawProducts.length === 0) {
      const fallbacks = buildShopifySearchFallbacks(normalized)
      for (const fallbackTerm of fallbacks) {
        const hits = await runPredictiveSearch(fallbackTerm)
        if (hits.length > 0) {
          rawProducts = hits
          break
        }
      }
    }

    return rawProducts
      .slice(0, limit)
      .map((node) => localizeProduct(normalizeProduct(node), locale))
  } catch (error) {
    if (!shouldFallbackToMockOnError()) {
      console.error('[shopify] searchProducts failed in production — returning empty list.', error)
      return []
    }
    console.error('[shopify] searchProducts failed — falling back to the mock catalog.', error)
    return searchMockProducts(normalized, limit, locale)
  }
}

/**
 * Handles known at build time. With Shopify configured the catalog is fetched
 * at request time, so routes render dynamically and stay fresh via cache tags.
 */
export function getStaticCollectionHandles(): string[] {
  return isShopifyConfigured() ? [] : getMockCollectionHandles()
}

export function getStaticProductHandles(): string[] {
  return isShopifyConfigured() ? [] : getMockProductHandles()
}

export type SitemapEntry = {
  handle: string
  updatedAt: string
}

type SitemapConnection = {
  nodes: SitemapEntry[]
  pageInfo: {
    hasNextPage: boolean
    endCursor: string | null
  }
}

const SITEMAP_PAGE_SIZE = 250
const SITEMAP_MAX_PAGES = 40

export async function getAllProductSitemapEntries(): Promise<SitemapEntry[]> {
  const fallback = () => {
    const now = new Date().toISOString()
    return getMockProductHandles().map((handle) => ({ handle, updatedAt: now }))
  }

  if (!isShopifyConfigured()) {
    return fallback()
  }

  try {
    const entries: SitemapEntry[] = []
    let after: string | null = null

    for (let page = 0; page < SITEMAP_MAX_PAGES; page += 1) {
      const data: { products: SitemapConnection } = await shopifyFetch<{
        products: SitemapConnection
      }>({
        query: SITEMAP_PRODUCTS_QUERY,
        variables: { first: SITEMAP_PAGE_SIZE, after },
        tags: ['products'],
      })
      entries.push(...data.products.nodes)
      if (!data.products.pageInfo.hasNextPage || !data.products.pageInfo.endCursor) {
        break
      }
      after = data.products.pageInfo.endCursor
    }

    return entries
  } catch (error) {
    if (!shouldFallbackToMockOnError()) {
      console.error(
        '[shopify] getAllProductSitemapEntries failed in production — returning empty list.',
        error,
      )
      return []
    }
    console.error(
      '[shopify] getAllProductSitemapEntries failed — falling back to mock handles.',
      error,
    )
    return fallback()
  }
}

export async function getAllCollectionSitemapEntries(): Promise<SitemapEntry[]> {
  const fallback = () => {
    const now = new Date().toISOString()
    return getMockCollectionHandles().map((handle) => ({ handle, updatedAt: now }))
  }

  if (!isShopifyConfigured()) {
    return fallback()
  }

  try {
    const entries: SitemapEntry[] = []
    let after: string | null = null

    for (let page = 0; page < SITEMAP_MAX_PAGES; page += 1) {
      const data: { collections: SitemapConnection } = await shopifyFetch<{
        collections: SitemapConnection
      }>({
        query: SITEMAP_COLLECTIONS_QUERY,
        variables: { first: SITEMAP_PAGE_SIZE, after },
        tags: ['collections'],
      })
      entries.push(...data.collections.nodes)
      if (!data.collections.pageInfo.hasNextPage || !data.collections.pageInfo.endCursor) {
        break
      }
      after = data.collections.pageInfo.endCursor
    }

    return entries
  } catch (error) {
    if (!shouldFallbackToMockOnError()) {
      console.error(
        '[shopify] getAllCollectionSitemapEntries failed in production — returning empty list.',
        error,
      )
      return []
    }
    console.error(
      '[shopify] getAllCollectionSitemapEntries failed — falling back to mock handles.',
      error,
    )
    return fallback()
  }
}
