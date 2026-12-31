export type ProductReview = {
  id: number
  title: string
  body: string
  rating: number
  reviewerName: string
  verifiedBuyer: boolean
  createdAt: string
}

export type ProductReviewsSummary = {
  reviews: ProductReview[]
  totalCount: number
  averageRating: number
  distribution: Record<1 | 2 | 3 | 4 | 5, number>
}

const JUDGEME_API_BASE = 'https://judge.me/api/v1'

function getConfig() {
  const apiToken = process.env.JUDGEME_API_TOKEN?.trim()
  const shopDomain = (
    process.env.JUDGEME_SHOP_DOMAIN || process.env.SHOPIFY_STORE_DOMAIN
  )
    ?.trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '')
  return { apiToken, shopDomain }
}

export function extractShopifyNumericId(gid: string): string | null {
  const match = gid.match(/^gid:\/\/shopify\/Product\/(\d+)$/)
  return match ? match[1] : null
}

function emptySummary(): ProductReviewsSummary {
  return {
    reviews: [],
    totalCount: 0,
    averageRating: 0,
    distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  }
}

async function resolveJudgeMeProductId({
  handle,
  externalId,
  apiToken,
  shopDomain,
}: {
  handle: string
  externalId: string | null
  apiToken: string
  shopDomain: string
}): Promise<number | null> {
  const params = new URLSearchParams({
    api_token: apiToken,
    shop_domain: shopDomain,
  })
  if (externalId) params.set('external_id', externalId)
  else params.set('handle', handle)

  try {
    const res = await fetch(`${JUDGEME_API_BASE}/products/-1?${params.toString()}`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return null
    const data = (await res.json()) as { product?: { id?: number } }
    return typeof data.product?.id === 'number' ? data.product.id : null
  } catch {
    return null
  }
}

type RawJudgeMeReview = {
  id: number
  title?: string | null
  body?: string | null
  rating?: number
  verified?: string | null
  hidden?: boolean
  curated?: string | null
  published?: boolean
  created_at?: string
  reviewer?: { name?: string | null } | null
}

export async function getProductReviews({
  productId,
  handle,
}: {
  productId: string
  handle: string
}): Promise<ProductReviewsSummary> {
  const { apiToken, shopDomain } = getConfig()
  if (!apiToken || !shopDomain) return emptySummary()

  const externalId = extractShopifyNumericId(productId)
  const internalId = await resolveJudgeMeProductId({
    handle,
    externalId,
    apiToken,
    shopDomain,
  })

  if (!internalId) return emptySummary()

  try {
    const params = new URLSearchParams({
      api_token: apiToken,
      shop_domain: shopDomain,
      product_id: String(internalId),
      published: 'true',
      per_page: '30',
    })

    const res = await fetch(`${JUDGEME_API_BASE}/reviews?${params.toString()}`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(8000),
    })

    if (!res.ok) return emptySummary()
    const payload = (await res.json()) as { reviews?: RawJudgeMeReview[] }
    const rawList = Array.isArray(payload.reviews) ? payload.reviews : []

    const reviews: ProductReview[] = rawList
      .filter((item) => !item.hidden && item.published !== false)
      .map((item) => ({
        id: item.id,
        title: (item.title ?? '').trim(),
        body: (item.body ?? '').trim(),
        rating: Math.min(5, Math.max(1, Math.round(Number(item.rating) || 5))),
        reviewerName: (item.reviewer?.name ?? '').trim() || 'Cliente Marvelle',
        verifiedBuyer:
          item.verified === 'buyer' || item.verified === 'verified-purchase',
        createdAt: item.created_at ?? new Date().toISOString(),
      }))

    const distribution: Record<1 | 2 | 3 | 4 | 5, number> = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    }

    let ratingSum = 0
    for (const review of reviews) {
      const star = review.rating as 1 | 2 | 3 | 4 | 5
      distribution[star] += 1
      ratingSum += review.rating
    }

    const totalCount = reviews.length
    const averageRating = totalCount > 0 ? Number((ratingSum / totalCount).toFixed(1)) : 0

    return {
      reviews,
      totalCount,
      averageRating,
      distribution,
    }
  } catch (error) {
    console.error('[judgeme] getProductReviews failed:', error)
    return emptySummary()
  }
}

export async function submitProductReview(input: {
  productId: string
  handle: string
  name: string
  email: string
  rating: number
  title: string
  body: string
}): Promise<{ ok: boolean; error?: string }> {
  const { shopDomain } = getConfig()
  if (!shopDomain) {
    return { ok: false, error: 'Judge.me is not configured.' }
  }

  const externalId = extractShopifyNumericId(input.productId)
  if (!externalId) {
    return { ok: false, error: 'Product is not linked to a Shopify ID.' }
  }

  try {
    const res = await fetch(`${JUDGEME_API_BASE}/reviews`, {
      method: 'POST',
      signal: AbortSignal.timeout(8000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        shop_domain: shopDomain,
        platform: 'shopify',
        id: Number(externalId),
        email: input.email.trim(),
        name: input.name.trim(),
        rating: Math.min(5, Math.max(1, Math.round(input.rating))),
        title: input.title.trim(),
        body: input.body.trim(),
      }),
    })

    if (!res.ok) {
      const txt = await res.text()
      console.error('[judgeme] submitProductReview failed:', res.status, txt.slice(0, 200))
      return { ok: false, error: 'Could not submit review right now.' }
    }

    return { ok: true }
  } catch (error) {
    console.error('[judgeme] submitProductReview error:', error)
    return { ok: false, error: 'Network error submitting review.' }
  }
}
