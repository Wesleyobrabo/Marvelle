import { NextResponse } from 'next/server'
import { getProductReviews, submitProductReview } from '@/lib/judgeme/client'
import { checkRateLimit, getClientIp } from '@/lib/rate-limit'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PRODUCT_ID_PATTERN = /^[a-zA-Z0-9:/_-]{1,120}$/
const HANDLE_PATTERN = /^[a-z0-9-]{1,120}$/

const REVIEWS_GET_RATE_LIMIT = { limit: 60, windowMs: 60 * 1000 }
const REVIEWS_POST_RATE_LIMIT = { limit: 5, windowMs: 15 * 60 * 1000 }

export async function GET(request: Request) {
  const ip = getClientIp(request.headers)
  const limitResult = await checkRateLimit(`reviews:get:${ip}`, REVIEWS_GET_RATE_LIMIT)
  if (!limitResult.allowed) {
    return NextResponse.json(
      { error: 'Too many requests.' },
      {
        status: 429,
        headers: { 'Retry-After': String(limitResult.retryAfterSeconds) },
      },
    )
  }

  const { searchParams } = new URL(request.url)
  const productId = (searchParams.get('productId') ?? '').trim()
  const handle = (searchParams.get('handle') ?? '').trim()

  if (!productId && !handle) {
    return NextResponse.json({ error: 'Missing product identifier.' }, { status: 400 })
  }

  if (productId && !PRODUCT_ID_PATTERN.test(productId)) {
    return NextResponse.json({ error: 'Invalid product identifier.' }, { status: 400 })
  }

  if (handle && !HANDLE_PATTERN.test(handle)) {
    return NextResponse.json({ error: 'Invalid product handle.' }, { status: 400 })
  }

  const summary = await getProductReviews({ productId, handle })
  return NextResponse.json(summary)
}

export async function POST(request: Request) {
  const ip = getClientIp(request.headers)
  const limitResult = await checkRateLimit(`reviews:post:${ip}`, REVIEWS_POST_RATE_LIMIT)
  if (!limitResult.allowed) {
    return NextResponse.json(
      { error: 'Too many requests.' },
      {
        status: 429,
        headers: { 'Retry-After': String(limitResult.retryAfterSeconds) },
      },
    )
  }

  let payload: Record<string, unknown>
  try {
    payload = (await request.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 })
  }

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 })
  }

  // Honeypot anti-spam trap
  if (typeof payload.website === 'string' && payload.website.trim().length > 0) {
    return NextResponse.json({ ok: true })
  }

  const productId = typeof payload.productId === 'string' ? payload.productId.trim() : ''
  const handle = typeof payload.handle === 'string' ? payload.handle.trim() : ''
  const name = typeof payload.name === 'string' ? payload.name.trim() : ''
  const email = typeof payload.email === 'string' ? payload.email.trim() : ''
  const title = typeof payload.title === 'string' ? payload.title.trim().slice(0, 160) : ''
  const body = typeof payload.body === 'string' ? payload.body.trim() : ''
  const rating = Number(payload.rating)

  if (
    !productId ||
    !PRODUCT_ID_PATTERN.test(productId) ||
    (handle && !HANDLE_PATTERN.test(handle)) ||
    name.length < 2 ||
    name.length > 120 ||
    !EMAIL_PATTERN.test(email) ||
    email.length > 254 ||
    body.length < 4 ||
    body.length > 3000 ||
    !Number.isFinite(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    return NextResponse.json({ error: 'Please complete all required fields.' }, { status: 400 })
  }

  const result = await submitProductReview({
    productId,
    handle,
    name,
    email,
    rating,
    title,
    body,
  })

  if (!result.ok) {
    return NextResponse.json({ error: result.error ?? 'Failed to submit review.' }, { status: 502 })
  }

  return NextResponse.json({ ok: true }, { status: 201 })
}
