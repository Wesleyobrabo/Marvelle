'use server'

import { headers } from 'next/headers'
import { getLocale } from '@/lib/i18n/server'
import { checkRateLimit, getClientIp } from '@/lib/rate-limit'
import { getCollectionByHandle } from '@/lib/shopify/queries'
import type { Collection } from '@/lib/shopify/types'

const HANDLE_PATTERN = /^[a-z0-9-]{1,80}$/
const NAVIGATION_RATE_LIMIT = { limit: 60, windowMs: 60 * 1000 }

export async function getCollectionAction(handle: string): Promise<Collection | null> {
  if (typeof handle !== 'string' || !HANDLE_PATTERN.test(handle)) return null

  try {
    const ip = getClientIp(await headers())
    const limitResult = await checkRateLimit(`navigation:${ip}`, NAVIGATION_RATE_LIMIT)
    if (!limitResult.allowed) return null

    const locale = await getLocale()
    return await getCollectionByHandle(handle, { first: 6, locale })
  } catch (error) {
    console.error('[navigation] getCollectionAction failed:', error)
    return null
  }
}
