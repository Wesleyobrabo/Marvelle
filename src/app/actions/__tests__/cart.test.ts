import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  addToCartAction,
  clearCartAction,
  getCartAction,
  removeCartLineAction,
  updateCartLineAction,
} from '@/app/actions/cart'
import { dictionaries } from '@/lib/i18n/dictionaries'

const { cookieJar, mockCookies, mockHeaders, mockIsShopifyConfigured, mockCheckRateLimit } =
  vi.hoisted(() => {
    const jar = new Map<string, string>()

    return {
      cookieJar: jar,
      mockCookies: vi.fn(async () => ({
        get: (name: string) => {
          const value = jar.get(name)
          return value !== undefined ? { name, value } : undefined
        },
        set: (name: string, value: string) => {
          jar.set(name, value)
        },
        delete: (name: string) => {
          jar.delete(name)
        },
      })),
      mockHeaders: vi.fn(async () => new Headers({ 'x-forwarded-for': '127.0.0.1' })),
      mockIsShopifyConfigured: vi.fn(() => false),
      mockCheckRateLimit: vi.fn(async () => ({
        allowed: true,
        remaining: 29,
        resetAt: Date.now() + 60_000,
      })),
    }
  })

vi.mock('next/headers', () => ({
  cookies: mockCookies,
  headers: mockHeaders,
}))

vi.mock('@/lib/shopify/client', () => ({
  isShopifyConfigured: mockIsShopifyConfigured,
}))

vi.mock('@/lib/rate-limit', () => ({
  checkRateLimit: mockCheckRateLimit,
  getClientIp: () => '127.0.0.1',
}))

const AVAILABLE_SERUM_30 = 'gid://marvelle/ProductVariant/hydra-veil-serum-30-ml'
const AVAILABLE_LIPSTICK_ROUGE = 'gid://marvelle/ProductVariant/velvet-matte-lipstick-rouge-01'
const SOLD_OUT_LIPSTICK_BERRY = 'gid://marvelle/ProductVariant/velvet-matte-lipstick-berry-04'
const MOCK_CART_COOKIE = 'marvelle_mock_cart'
const PT_CART = dictionaries['pt-PT'].cart

describe('cart server actions (mock catalog mode)', () => {
  beforeEach(() => {
    cookieJar.clear()
    mockIsShopifyConfigured.mockReturnValue(false)
    mockCheckRateLimit.mockResolvedValue({
      allowed: true,
      remaining: 29,
      resetAt: Date.now() + 60_000,
    })
  })

  it('returns null from getCartAction when no cart cookie exists or when cookie is corrupted', async () => {
    expect(await getCartAction()).toBeNull()

    cookieJar.set(MOCK_CART_COOKIE, '%%%not-valid-base64-json%%%')
    expect(await getCartAction()).toBeNull()

    const malformed = Buffer.from(JSON.stringify({ wrong: 'shape' }), 'utf8').toString('base64url')
    cookieJar.set(MOCK_CART_COOKIE, malformed)
    expect(await getCartAction()).toBeNull()
  })

  it('adds items, hydrates cart via getCartAction and calculates totals accurately', async () => {
    const added = await addToCartAction({ variantId: AVAILABLE_SERUM_30, quantity: 2 })

    expect(added.error).toBeNull()
    expect(added.cart).not.toBeNull()
    expect(added.cart?.totalQuantity).toBe(2)
    expect(added.cart?.cost.subtotalAmount).toEqual({ amount: '136.00', currencyCode: 'EUR' })
    expect(added.cart?.lines).toHaveLength(1)

    const loaded = await getCartAction()
    expect(loaded?.totalQuantity).toBe(2)
    expect(loaded?.cost.totalAmount.amount).toBe('136.00')
  })

  it('merges repeated adds of the same variant and caps quantity at MAX_QUANTITY (10)', async () => {
    const first = await addToCartAction({ variantId: AVAILABLE_SERUM_30, quantity: 7 })
    expect(first.error).toBeNull()
    expect(first.cart?.totalQuantity).toBe(7)

    const second = await addToCartAction({ variantId: AVAILABLE_SERUM_30, quantity: 6 })
    expect(second.error).toBeNull()
    expect(second.cart?.lines).toHaveLength(1)
    expect(second.cart?.lines[0]?.quantity).toBe(10)
    expect(second.cart?.totalQuantity).toBe(10)
    expect(second.cart?.cost.subtotalAmount.amount).toBe('680.00')
  })

  it('rejects missing variants, sold-out variants and invalid quantities', async () => {
    const missing = await addToCartAction({ variantId: 'gid://marvelle/ProductVariant/unknown' })
    expect(missing).toEqual({ cart: null, error: PT_CART.productUnavailable })

    const soldOut = await addToCartAction({ variantId: SOLD_OUT_LIPSTICK_BERRY })
    expect(soldOut).toEqual({ cart: null, error: PT_CART.variantSoldOut })

    const tooMany = await addToCartAction({ variantId: AVAILABLE_SERUM_30, quantity: 11 })
    expect(tooMany).toEqual({ cart: null, error: PT_CART.invalidItem })

    const zero = await addToCartAction({ variantId: AVAILABLE_SERUM_30, quantity: 0 })
    expect(zero).toEqual({ cart: null, error: PT_CART.invalidItem })
  })

  it('updates line quantity and rejects invalid update quantities', async () => {
    const added = await addToCartAction({ variantId: AVAILABLE_LIPSTICK_ROUGE, quantity: 1 })
    const lineId = added.cart?.lines[0]?.id ?? ''
    expect(lineId).toBeTruthy()

    const updated = await updateCartLineAction({ lineId, quantity: 4 })
    expect(updated.error).toBeNull()
    expect(updated.cart?.totalQuantity).toBe(4)
    expect(updated.cart?.cost.subtotalAmount.amount).toBe('144.00')

    const invalid = await updateCartLineAction({ lineId, quantity: 11 })
    expect(invalid).toEqual({ cart: null, error: PT_CART.invalidQuantity })
  })

  it('removes individual lines and deletes the cookie when the last line is removed', async () => {
    const first = await addToCartAction({ variantId: AVAILABLE_SERUM_30, quantity: 1 })
    const second = await addToCartAction({ variantId: AVAILABLE_LIPSTICK_ROUGE, quantity: 2 })
    expect(second.cart?.lines).toHaveLength(2)

    const serumLineId = first.cart?.lines[0]?.id ?? ''
    const afterFirstRemove = await removeCartLineAction({ lineId: serumLineId })
    expect(afterFirstRemove.error).toBeNull()
    expect(afterFirstRemove.cart?.lines).toHaveLength(1)
    expect(afterFirstRemove.cart?.totalQuantity).toBe(2)

    const lipstickLineId = afterFirstRemove.cart?.lines[0]?.id ?? ''
    const afterLastRemove = await removeCartLineAction({ lineId: lipstickLineId })
    expect(afterLastRemove).toEqual({ cart: null, error: null })
    expect(cookieJar.has(MOCK_CART_COOKIE)).toBe(false)
  })

  it('clears the entire cart via clearCartAction', async () => {
    await addToCartAction({ variantId: AVAILABLE_SERUM_30, quantity: 2 })
    expect(cookieJar.has(MOCK_CART_COOKIE)).toBe(true)

    const cleared = await clearCartAction()
    expect(cleared).toEqual({ cart: null, error: null })
    expect(cookieJar.has(MOCK_CART_COOKIE)).toBe(false)
    expect(await getCartAction()).toBeNull()
  })

  it('returns rate_limited when rate limiter rejects the request', async () => {
    mockCheckRateLimit.mockResolvedValueOnce({
      allowed: false,
      remaining: 0,
      resetAt: Date.now() + 60_000,
    })

    const result = await addToCartAction({ variantId: AVAILABLE_SERUM_30, quantity: 1 })
    expect(result).toEqual({ cart: null, error: PT_CART.rateLimited })
  })
})
