import { NextResponse } from 'next/server'
import { checkRateLimit, getClientIp } from '@/lib/rate-limit'
import { isShopifyAdminConfigured, shopifyAdminGraphql } from '@/lib/shopify/admin'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const CONTACT_RATE_LIMIT = { limit: 5, windowMs: 15 * 60 * 1000 }
const DEFAULT_CONTACT_METAOBJECT_TYPE = '$app:contact_message'

type ContactPayload = {
  name?: unknown
  email?: unknown
  orderNumber?: unknown
  message?: unknown
  locale?: unknown
  website?: unknown // honeypot
}

type MetaobjectCreateResponse = {
  metaobjectCreate: {
    metaobject: {
      id: string
      handle: string
    } | null
    userErrors: {
      field?: string[] | null
      message: string
      code?: string | null
    }[]
  }
}

const CREATE_CONTACT_METAOBJECT_MUTATION = /* GraphQL */ `
  mutation CreateContactMessage($metaobject: MetaobjectCreateInput!) {
    metaobjectCreate(metaobject: $metaobject) {
      metaobject {
        id
        handle
      }
      userErrors {
        field
        message
        code
      }
    }
  }
`

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim()
}

async function saveContactToShopify(input: {
  name: string
  email: string
  orderNumber: string
  message: string
  locale: string
}): Promise<void> {
  const type = process.env.SHOPIFY_CONTACT_METAOBJECT_TYPE || DEFAULT_CONTACT_METAOBJECT_TYPE
  const fields: { key: string; value: string }[] = [
    { key: 'name', value: input.name },
    { key: 'email', value: input.email },
    { key: 'message', value: input.message },
    { key: 'locale', value: input.locale },
    { key: 'submitted_at', value: new Date().toISOString() },
  ]

  if (input.orderNumber) {
    fields.push({ key: 'order_number', value: input.orderNumber })
  }

  const data = await shopifyAdminGraphql<MetaobjectCreateResponse>({
    query: CREATE_CONTACT_METAOBJECT_MUTATION,
    variables: {
      metaobject: {
        type,
        fields,
      },
    },
  })

  const errors = data.metaobjectCreate.userErrors
  if (errors.length > 0) {
    throw new Error(`Shopify metaobjectCreate failed: ${errors.map((e) => e.message).join('; ')}`)
  }
}

export async function POST(request: Request) {
  const ip = getClientIp(request.headers)
  const limitResult = await checkRateLimit(`contact:${ip}`, CONTACT_RATE_LIMIT)
  if (!limitResult.allowed) {
    return NextResponse.json(
      { ok: false, error: 'rate_limited' },
      {
        status: 429,
        headers: { 'Retry-After': String(limitResult.retryAfterSeconds) },
      },
    )
  }

  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_json' }, { status: 400 })
  }

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return NextResponse.json({ ok: false, error: 'invalid_json' }, { status: 400 })
  }

  try {
    const body = raw as ContactPayload

    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true })
    }

    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const orderNumber =
      typeof body.orderNumber === 'string' ? body.orderNumber.trim().slice(0, 60) : ''
    const message = typeof body.message === 'string' ? body.message.trim() : ''
    const locale = body.locale === 'en' ? 'en' : 'pt-PT'

    if (name.length < 2 || name.length > 120) {
      return NextResponse.json({ ok: false, error: 'invalid_name' }, { status: 400 })
    }
    if (!EMAIL_PATTERN.test(email) || email.length > 254) {
      return NextResponse.json({ ok: false, error: 'invalid_email' }, { status: 400 })
    }
    if (message.length < 10 || message.length > 3000) {
      return NextResponse.json({ ok: false, error: 'invalid_message' }, { status: 400 })
    }

    const safeName = sanitizeHeaderValue(name)
    const safeOrderNumber = sanitizeHeaderValue(orderNumber)
    const resendKey = process.env.RESEND_API_KEY
    let provider: 'shopify' | 'resend' | 'log' = 'log'

    if (isShopifyAdminConfigured()) {
      await saveContactToShopify({
        name: safeName,
        email,
        orderNumber: safeOrderNumber,
        message,
        locale,
      })
      provider = 'shopify'
    } else if (resendKey) {
      const inbox = process.env.CONTACT_INBOX_EMAIL || 'care@marvelle.com'
      const from = process.env.RESEND_FROM_EMAIL || 'Marvelle Client Care <onboarding@resend.dev>'

      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        signal: AbortSignal.timeout(8000),
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [inbox],
          reply_to: email,
          subject: `[Marvelle Apoio] ${safeName}${safeOrderNumber ? ` · Encomenda ${safeOrderNumber}` : ''}`,
          text: [
            `Nome: ${safeName}`,
            `Email: ${email}`,
            safeOrderNumber ? `Encomenda: ${safeOrderNumber}` : null,
            `Idioma: ${locale}`,
            '',
            message,
          ]
            .filter((line): line is string => line !== null)
            .join('\n'),
        }),
      })

      if (!response.ok) {
        throw new Error(`Resend responded with ${response.status}`)
      }
      provider = 'resend'
    } else if (process.env.NODE_ENV === 'production') {
      console.error('[contact] provider not configured in production', {
        provider,
        locale,
        timestamp: new Date().toISOString(),
      })
      return NextResponse.json({ ok: false, error: 'service_unavailable' }, { status: 503 })
    } else {
      console.info(
        '[contact] message received (configure Shopify Admin or RESEND_API_KEY to persist/forward):',
        {
          provider,
          locale,
          hasOrderNumber: Boolean(orderNumber),
          messageLength: message.length,
          timestamp: new Date().toISOString(),
        },
      )
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('[contact] failed to process message:', {
      error: error instanceof Error ? error.message : 'unknown_error',
    })
    return NextResponse.json({ ok: false, error: 'server_error' }, { status: 500 })
  }
}
