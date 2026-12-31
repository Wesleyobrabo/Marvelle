import { createHmac, timingSafeEqual } from 'node:crypto'
import { revalidateTag } from 'next/cache'
import { NextResponse } from 'next/server'

/**
 * Webhook endpoint for Shopify, Sanity, and manual cache revalidation.
 *
 * Accepted authentication methods (validated with timingSafeEqual):
 *   1. Shopify webhook: `x-shopify-hmac-sha256` signed with `SHOPIFY_WEBHOOK_SECRET`
 *      -> invalidates `products`, `collections`
 *   2. Sanity webhook: `sanity-webhook-signature` (`t=...,v1=...`) signed with
 *      `SANITY_WEBHOOK_SECRET` within a 300s window
 *      -> invalidates `sanity`
 *   3. Manual header: `x-revalidate-secret` matching `REVALIDATE_SECRET`
 *      -> invalidates `products`, `collections`, `sanity`
 */

const SHOPIFY_TAGS = ['products', 'collections'] as const
const SANITY_TAGS = ['sanity'] as const
const ALL_TAGS = ['products', 'collections', 'sanity'] as const
const SANITY_MAX_AGE_MS = 300_000

function timingSafeStringEqual(provided: string, expected: string): boolean {
  const providedBuffer = Buffer.from(provided, 'utf8')
  const expectedBuffer = Buffer.from(expected, 'utf8')
  if (providedBuffer.length !== expectedBuffer.length) return false
  return timingSafeEqual(providedBuffer, expectedBuffer)
}

function verifyShopifyWebhook(
  rawBody: string,
  headerValue: string | null,
  secret: string | undefined,
): boolean {
  if (!headerValue || !secret) return false
  const expected = createHmac('sha256', secret).update(rawBody, 'utf8').digest('base64')
  return timingSafeStringEqual(headerValue.trim(), expected)
}

function verifySanityWebhook(
  rawBody: string,
  headerValue: string | null,
  secret: string | undefined,
): boolean {
  if (!headerValue || !secret) return false

  let timestampRaw: string | null = null
  let signature: string | null = null

  for (const part of headerValue.split(',')) {
    const eqIndex = part.indexOf('=')
    if (eqIndex === -1) continue
    const key = part.slice(0, eqIndex).trim()
    const value = part.slice(eqIndex + 1).trim()
    if (key === 't') timestampRaw = value
    else if (key === 'v1') signature = value
  }

  if (!timestampRaw || !signature || !/^\d+$/.test(timestampRaw)) return false

  const parsedTs = Number(timestampRaw)
  if (!Number.isFinite(parsedTs)) return false
  const timestampMs = parsedTs < 1e12 ? parsedTs * 1000 : parsedTs
  if (Math.abs(Date.now() - timestampMs) > SANITY_MAX_AGE_MS) return false

  const signedPayload = `${timestampRaw}.${rawBody}`
  const expectedBase64Url = createHmac('sha256', secret)
    .update(signedPayload, 'utf8')
    .digest('base64url')
  if (timingSafeStringEqual(signature, expectedBase64Url)) return true

  const expectedBase64 = createHmac('sha256', secret)
    .update(signedPayload, 'utf8')
    .digest('base64')
  return timingSafeStringEqual(signature, expectedBase64)
}

function verifyManualSecret(
  headerValue: string | null,
  secret: string | undefined,
): boolean {
  if (!headerValue || !secret) return false
  return timingSafeStringEqual(headerValue, secret)
}

export async function POST(request: Request) {
  const shopifySecret = process.env.SHOPIFY_WEBHOOK_SECRET
  const sanitySecret = process.env.SANITY_WEBHOOK_SECRET
  const manualSecret = process.env.REVALIDATE_SECRET

  if (!shopifySecret && !sanitySecret && !manualSecret) {
    return NextResponse.json(
      { revalidated: false, error: 'Revalidation is not configured.' },
      { status: 500 },
    )
  }

  const rawBody = await request.text()

  let source: 'shopify' | 'sanity' | 'manual' | null = null
  let tags: readonly string[] = []

  if (
    verifyShopifyWebhook(
      rawBody,
      request.headers.get('x-shopify-hmac-sha256'),
      shopifySecret,
    )
  ) {
    source = 'shopify'
    tags = SHOPIFY_TAGS
  } else if (
    verifySanityWebhook(
      rawBody,
      request.headers.get('sanity-webhook-signature'),
      sanitySecret,
    )
  ) {
    source = 'sanity'
    tags = SANITY_TAGS
  } else if (
    verifyManualSecret(request.headers.get('x-revalidate-secret'), manualSecret)
  ) {
    source = 'manual'
    tags = ALL_TAGS
  }

  if (!source) {
    return NextResponse.json(
      { revalidated: false, error: 'Invalid revalidation signature.' },
      { status: 401 },
    )
  }

  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 })
  }

  return NextResponse.json({
    revalidated: true,
    source,
    tags,
    revalidatedAt: new Date().toISOString(),
  })
}
