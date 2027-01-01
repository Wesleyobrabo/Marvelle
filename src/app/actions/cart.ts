'use server'

import { randomUUID } from 'node:crypto'
import { cookies, headers } from 'next/headers'
import { moneyFromAmount } from '@/lib/format'
import { localizeProduct } from '@/lib/i18n/catalog-pt'
import type { Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { getLocale } from '@/lib/i18n/server'
import { checkRateLimit, getClientIp } from '@/lib/rate-limit'
import { isValidPortugueseNif, normalizePortugueseNif } from '@/lib/nif'
import { isShopifyConfigured } from '@/lib/shopify/client'
import { findMockVariant } from '@/lib/shopify/mock'
import {
  cartCreate,
  cartLinesAdd,
  cartLinesRemove,
  cartLinesUpdate,
  cartNifUpdate,
  getCart,
} from '@/lib/shopify/mutations'
import type { Cart, CartLine } from '@/lib/shopify/types'

export type CartResult = {
  cart: Cart | null
  error: string | null
}

const CART_COOKIE = 'marvelle_cart_id'
const MOCK_CART_COOKIE = 'marvelle_mock_cart'
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30
const MAX_QUANTITY = 10
const MAX_MOCK_LINES = 25
const MAX_MOCK_COOKIE_BYTES = 3500
const CART_RATE_LIMIT = { limit: 30, windowMs: 60 * 1000 }
const EXPIRED_CART_PATTERN = /does not exist|not found|invalid.*cart|expired/i

function isExpiredCartError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : ''
  return EXPIRED_CART_PATTERN.test(msg)
}

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: COOKIE_MAX_AGE,
} as const

async function isCartRateLimited(): Promise<boolean> {
  const ip = getClientIp(await headers())
  const result = await checkRateLimit(`cart:${ip}`, CART_RATE_LIMIT)
  return !result.allowed
}

/* -------------------------------------------------------------------------- */
/* Mock cart stored in an HTTP-only cookie                                    */
/* -------------------------------------------------------------------------- */

type StoredMockLine = {
  id: string
  variantId: string
  quantity: number
}

type StoredMockCart = {
  id: string
  nif?: string
  lines: StoredMockLine[]
}

function encodeMockCart(cart: StoredMockCart): string {
  return Buffer.from(JSON.stringify(cart), 'utf8').toString('base64url')
}

function decodeMockCart(raw: string | undefined): StoredMockCart | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8')) as StoredMockCart
    if (!parsed?.id || !Array.isArray(parsed.lines)) return null
    return {
      id: String(parsed.id),
      nif: typeof parsed.nif === 'string' && parsed.nif.length <= 16 ? parsed.nif : undefined,
      lines: parsed.lines
        .filter(
          (line) =>
            typeof line?.id === 'string' &&
            typeof line?.variantId === 'string' &&
            Number.isInteger(line?.quantity) &&
            line.quantity > 0,
        )
        .slice(0, MAX_MOCK_LINES),
    }
  } catch {
    return null
  }
}

async function readMockCartCookie(): Promise<StoredMockCart | null> {
  const cookieStore = await cookies()
  return decodeMockCart(cookieStore.get(MOCK_CART_COOKIE)?.value)
}

async function writeMockCartCookie(cart: StoredMockCart | null): Promise<boolean> {
  const cookieStore = await cookies()
  if (!cart || cart.lines.length === 0) {
    cookieStore.delete(MOCK_CART_COOKIE)
    return true
  }
  if (cart.lines.length > MAX_MOCK_LINES) {
    return false
  }
  const encoded = encodeMockCart(cart)
  if (Buffer.byteLength(encoded, 'utf8') > MAX_MOCK_COOKIE_BYTES) {
    return false
  }
  cookieStore.set(MOCK_CART_COOKIE, encoded, COOKIE_OPTIONS)
  return true
}

/** Rehydrates the stored lines against the mock catalog (prices always fresh). */
function resolveMockCart(stored: StoredMockCart | null, locale: Locale): Cart | null {
  if (!stored) return null

  const lines: CartLine[] = []
  let totalQuantity = 0
  let subtotal = 0
  let currencyCode = 'EUR'

  for (const storedLine of stored.lines) {
    const found = findMockVariant(storedLine.variantId)
    if (!found) continue

    const product = localizeProduct(found.product, locale)
    const variant =
      product.variants.find((entry) => entry.id === found.variant.id) ?? found.variant
    const lineTotal = Number(variant.price.amount) * storedLine.quantity
    currencyCode = variant.price.currencyCode

    lines.push({
      id: storedLine.id,
      quantity: storedLine.quantity,
      cost: {
        totalAmount: moneyFromAmount(lineTotal, variant.price.currencyCode),
      },
      merchandise: {
        ...variant,
        product: {
          id: product.id,
          handle: product.handle,
          title: product.title,
          featuredImage: product.featuredImage,
        },
      },
    })

    totalQuantity += storedLine.quantity
    subtotal += lineTotal
  }

  if (lines.length === 0) return null

  return {
    id: `mock-cart-${stored.id}`,
    checkoutUrl: null,
    totalQuantity,
    nif: stored.nif ?? null,
    lines,
    cost: {
      subtotalAmount: moneyFromAmount(subtotal, currencyCode),
      totalAmount: moneyFromAmount(subtotal, currencyCode),
      totalTaxAmount: null,
    },
  }
}

/* -------------------------------------------------------------------------- */
/* Validation helpers                                                         */
/* -------------------------------------------------------------------------- */

function isShortString(value: unknown, max = 240): value is string {
  return typeof value === 'string' && value.length > 0 && value.length <= max
}

function parseQuantity(value: unknown, min: number): number | null {
  if (typeof value !== 'number' || !Number.isInteger(value)) return null
  if (value < min || value > MAX_QUANTITY) return null
  return value
}

/* -------------------------------------------------------------------------- */
/* Server Actions                                                             */
/* -------------------------------------------------------------------------- */

export async function getCartAction(): Promise<Cart | null> {
  const locale = await getLocale()

  if (!isShopifyConfigured()) {
    return resolveMockCart(await readMockCartCookie(), locale)
  }

  const cookieStore = await cookies()
  const cartId = cookieStore.get(CART_COOKIE)?.value
  if (!cartId) return null

  try {
    const cart = await getCart(cartId, locale)
    if (!cart) cookieStore.delete(CART_COOKIE)
    return cart
  } catch (error) {
    console.error('[cart] Failed to load the Shopify cart:', error)
    return null
  }
}

export async function addToCartAction(input: {
  variantId: string
  quantity?: number
}): Promise<CartResult> {
  const locale = await getLocale()
  const dict = getDictionary(locale).cart

  if (await isCartRateLimited()) {
    return { cart: null, error: dict.rateLimited }
  }

  const variantId = input?.variantId
  const quantity = parseQuantity(input?.quantity ?? 1, 1)

  if (!isShortString(variantId) || quantity === null) {
    return { cart: null, error: dict.invalidItem }
  }

  if (!isShopifyConfigured()) {
    const found = findMockVariant(variantId)
    if (!found) return { cart: null, error: dict.productUnavailable }
    if (!found.variant.availableForSale) {
      return {
        cart: null,
        error: dict.variantSoldOut,
      }
    }

    const stored = (await readMockCartCookie()) ?? { id: randomUUID(), lines: [] }
    const existing = stored.lines.find((line) => line.variantId === variantId)

    if (existing) {
      existing.quantity = Math.min(existing.quantity + quantity, MAX_QUANTITY)
    } else {
      if (stored.lines.length >= MAX_MOCK_LINES) {
        return { cart: null, error: dict.bagLimitReached }
      }
      stored.lines.push({
        id: `mock-line-${randomUUID()}`,
        variantId,
        quantity,
      })
    }

    const written = await writeMockCartCookie(stored)
    if (!written) {
      return { cart: null, error: dict.bagLimitReached }
    }
    return { cart: resolveMockCart(stored, locale), error: null }
  }

  try {
    const cookieStore = await cookies()
    const cartId = cookieStore.get(CART_COOKIE)?.value
    const lines = [{ merchandiseId: variantId, quantity }]

    let cart: Cart
    if (cartId) {
      try {
        cart = await cartLinesAdd(cartId, lines, locale)
      } catch (addError) {
        if (!isExpiredCartError(addError)) {
          throw addError
        }
        // Only recreate when the stored cart itself expired or was completed.
        cart = await cartCreate(lines, locale)
      }
    } else {
      cart = await cartCreate(lines, locale)
    }

    cookieStore.set(CART_COOKIE, cart.id, COOKIE_OPTIONS)
    return { cart, error: null }
  } catch (error) {
    console.error('[cart] addToCartAction failed:', error)
    return { cart: null, error: dict.genericError }
  }
}

export async function updateCartLineAction(input: {
  lineId: string
  quantity: number
}): Promise<CartResult> {
  const locale = await getLocale()
  const dict = getDictionary(locale).cart

  if (await isCartRateLimited()) {
    return { cart: null, error: dict.rateLimited }
  }

  const lineId = input?.lineId
  const quantity = parseQuantity(input?.quantity, 1)

  if (!isShortString(lineId) || quantity === null) {
    return { cart: null, error: dict.invalidQuantity }
  }

  if (!isShopifyConfigured()) {
    const stored = await readMockCartCookie()
    if (!stored) return { cart: null, error: null }

    const line = stored.lines.find((entry) => entry.id === lineId)
    if (!line) return { cart: resolveMockCart(stored, locale), error: null }

    line.quantity = quantity
    const written = await writeMockCartCookie(stored)
    if (!written) {
      return { cart: null, error: dict.bagLimitReached }
    }
    return { cart: resolveMockCart(stored, locale), error: null }
  }

  const cookieStore = await cookies()
  const cartId = cookieStore.get(CART_COOKIE)?.value
  if (!cartId) {
    return { cart: null, error: dict.bagExpired }
  }

  try {
    const cart = await cartLinesUpdate(cartId, [{ id: lineId, quantity }], locale)
    return { cart, error: null }
  } catch (error) {
    if (isExpiredCartError(error)) {
      cookieStore.delete(CART_COOKIE)
      return { cart: null, error: dict.bagExpired }
    }
    console.error('[cart] updateCartLineAction failed:', error)
    return { cart: null, error: dict.genericError }
  }
}

export async function removeCartLineAction(input: { lineId: string }): Promise<CartResult> {
  const locale = await getLocale()
  const dict = getDictionary(locale).cart

  if (await isCartRateLimited()) {
    return { cart: null, error: dict.rateLimited }
  }

  const lineId = input?.lineId

  if (!isShortString(lineId)) {
    return { cart: null, error: dict.invalidItem }
  }

  if (!isShopifyConfigured()) {
    const stored = await readMockCartCookie()
    if (!stored) return { cart: null, error: null }

    const nextCart: StoredMockCart = {
      ...stored,
      lines: stored.lines.filter((line) => line.id !== lineId),
    }
    await writeMockCartCookie(nextCart)
    return { cart: resolveMockCart(nextCart, locale), error: null }
  }

  const cookieStore = await cookies()
  const cartId = cookieStore.get(CART_COOKIE)?.value
  if (!cartId) return { cart: null, error: null }

  try {
    const cart = await cartLinesRemove(cartId, [lineId], locale)
    return { cart, error: null }
  } catch (error) {
    if (isExpiredCartError(error)) {
      cookieStore.delete(CART_COOKIE)
      return { cart: null, error: null }
    }
    console.error('[cart] removeCartLineAction failed:', error)
    return { cart: null, error: dict.genericError }
  }
}

/** Empties the bag. Used by the demo checkout confirmation on the mock catalog. */
export async function clearCartAction(): Promise<CartResult> {
  const locale = await getLocale()
  const dict = getDictionary(locale).cart

  if (await isCartRateLimited()) {
    return { cart: null, error: dict.rateLimited }
  }

  if (!isShopifyConfigured()) {
    await writeMockCartCookie(null)
    return { cart: null, error: null }
  }

  const cookieStore = await cookies()
  const cartId = cookieStore.get(CART_COOKIE)?.value
  if (!cartId) return { cart: null, error: null }

  try {
    const current = await getCart(cartId, locale)
    if (!current) {
      cookieStore.delete(CART_COOKIE)
      return { cart: null, error: null }
    }
    if (current.lines.length === 0) {
      cookieStore.delete(CART_COOKIE)
      return { cart: null, error: null }
    }

    const cart = await cartLinesRemove(
      cartId,
      current.lines.map((line) => line.id),
      locale,
    )
    return { cart, error: null }
  } catch (error) {
    if (isExpiredCartError(error)) {
      cookieStore.delete(CART_COOKIE)
      return { cart: null, error: null }
    }
    console.error('[cart] clearCartAction failed:', error)
    return { cart: null, error: dict.genericError }
  }
}

/** Saves or clears an optional Portuguese NIF on the cart (attribute + note) for Moloni invoicing. */
export async function updateCartNifAction(input: { nif: string }): Promise<CartResult> {
  const locale = await getLocale()
  const dict = getDictionary(locale).cart

  if (await isCartRateLimited()) {
    return { cart: null, error: dict.rateLimited }
  }

  const raw = typeof input?.nif === 'string' ? input.nif : ''
  const normalized = normalizePortugueseNif(raw)

  if (normalized.length > 0 && !isValidPortugueseNif(normalized)) {
    return { cart: null, error: dict.invalidNif }
  }

  if (!isShopifyConfigured()) {
    const stored = await readMockCartCookie()
    if (!stored) return { cart: null, error: null }

    const nextCart: StoredMockCart = {
      ...stored,
      nif: normalized || undefined,
    }
    await writeMockCartCookie(nextCart)
    return { cart: resolveMockCart(nextCart, locale), error: null }
  }

  const cookieStore = await cookies()
  const cartId = cookieStore.get(CART_COOKIE)?.value
  if (!cartId) {
    return { cart: null, error: dict.bagExpired }
  }

  try {
    const cart = await cartNifUpdate(cartId, normalized, locale)
    return { cart, error: null }
  } catch (error) {
    if (isExpiredCartError(error)) {
      cookieStore.delete(CART_COOKIE)
      return { cart: null, error: dict.bagExpired }
    }
    console.error('[cart] updateCartNifAction failed:', error)
    return { cart: null, error: dict.genericError }
  }
}
