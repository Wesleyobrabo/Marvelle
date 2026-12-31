'use server'

import { headers } from 'next/headers'
import { getLocale } from '@/lib/i18n/server'
import { checkRateLimit, getClientIp } from '@/lib/rate-limit'
import { searchProducts } from '@/lib/shopify/queries'
import type { Product } from '@/lib/shopify/types'

const MAX_QUERY_LENGTH = 80
const RESULT_LIMIT = 6
const SEARCH_RATE_LIMIT = { limit: 40, windowMs: 60 * 1000 }

export async function searchProductsAction(query: string): Promise<Product[]> {
  if (typeof query !== 'string') return []

  const normalized = query.trim().slice(0, MAX_QUERY_LENGTH)
  if (!normalized) return []

  const ip = getClientIp(await headers())
  const limitResult = await checkRateLimit(`search:${ip}`, SEARCH_RATE_LIMIT)
  if (!limitResult.allowed) return []

  try {
    const locale = await getLocale()
    return await searchProducts(normalized, RESULT_LIMIT, locale)
  } catch (error) {
    console.error('[search] searchProductsAction failed:', error)
    return []
  }
}
