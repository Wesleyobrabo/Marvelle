import { NextResponse } from 'next/server'
import { checkRateLimit, getClientIp } from '@/lib/rate-limit'

const EMAIL_PATTERN = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z0-9-]{2,}$/i
const NEWSLETTER_RATE_LIMIT = { limit: 5, windowMs: 15 * 60 * 1000 }

type NewsletterPayload = {
  email?: unknown
  locale?: unknown
  website?: unknown // honeypot
}

type ProviderResult =
  | { handled: true; alreadySubscribed: boolean }
  | { handled: false }

async function subscribeViaKlaviyo(email: string): Promise<ProviderResult> {
  const apiKey = process.env.KLAVIYO_API_KEY
  const listId = process.env.KLAVIYO_LIST_ID
  if (!apiKey || !listId) return { handled: false }

  // Fast, safe pre-check: detect if this email already has active marketing consent in Klaviyo.
  try {
    const filter = encodeURIComponent(`equals(email,"${email}")`)
    const lookupRes = await fetch(
      `https://a.klaviyo.com/api/profiles/?filter=${filter}&additional-fields[profile]=subscriptions`,
      {
        method: 'GET',
        signal: AbortSignal.timeout(4000),
        headers: {
          Authorization: `Klaviyo-API-Key ${apiKey}`,
          Accept: 'application/json',
          revision: '2024-10-15',
        },
      },
    )

    if (lookupRes.ok) {
      const lookupJson = (await lookupRes.json()) as {
        data?: {
          attributes?: {
            subscriptions?: {
              email?: { marketing?: { consent?: string } }
            }
          }
        }[]
      }
      const consent = lookupJson.data?.[0]?.attributes?.subscriptions?.email?.marketing?.consent
      if (consent === 'SUBSCRIBED') {
        return { handled: true, alreadySubscribed: true }
      }
    }
  } catch {
    // Non-fatal: if lookup fails or times out, fall through to bulk subscribe job.
  }

  const response = await fetch('https://a.klaviyo.com/api/profile-subscription-bulk-create-jobs/', {
    method: 'POST',
    signal: AbortSignal.timeout(8000),
    headers: {
      Authorization: `Klaviyo-API-Key ${apiKey}`,
      'Content-Type': 'application/json',
      revision: '2024-10-15',
    },
    body: JSON.stringify({
      data: {
        type: 'profile-subscription-bulk-create-job',
        attributes: {
          profiles: {
            data: [
              {
                type: 'profile',
                attributes: {
                  email,
                  subscriptions: {
                    email: { marketing: { consent: 'SUBSCRIBED' } },
                  },
                },
              },
            ],
          },
        },
        relationships: {
          list: { data: { type: 'list', id: listId } },
        },
      },
    }),
  })

  if (!response.ok) {
    throw new Error(`Klaviyo responded with ${response.status}`)
  }
  return { handled: true, alreadySubscribed: false }
}

async function subscribeViaShopifyAdmin(email: string, locale: string): Promise<ProviderResult> {
  const domain = process.env.SHOPIFY_STORE_DOMAIN?.replace(/^https?:\/\//, '').replace(/\/$/, '')
  const adminToken = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN
  if (!domain || !adminToken) return { handled: false }

  const apiVersion = process.env.SHOPIFY_API_VERSION ?? '2025-10'
  const endpoint = `https://${domain}/admin/api/${apiVersion}/graphql.json`

  async function adminGraphql<T>(query: string, variables: Record<string, unknown>): Promise<T> {
    const response = await fetch(endpoint, {
      method: 'POST',
      signal: AbortSignal.timeout(8000),
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': adminToken as string,
      },
      body: JSON.stringify({ query, variables }),
    })

    if (!response.ok) {
      throw new Error(`Shopify Admin API responded with ${response.status}`)
    }

    const json = (await response.json()) as {
      errors?: { message?: string }[]
      data?: T
    }
    if (json.errors?.length) {
      throw new Error(json.errors[0]?.message || 'Shopify Admin GraphQL error')
    }
    return (json.data ?? {}) as T
  }

  const createData = await adminGraphql<{
    customerCreate?: { userErrors?: { message?: string }[] }
  }>(
    `
      mutation NewsletterCustomerCreate($input: CustomerInput!) {
        customerCreate(input: $input) {
          customer { id email }
          userErrors { field message }
        }
      }
    `,
    {
      input: {
        email,
        locale: locale === 'en' ? 'en' : 'pt-PT',
        tags: ['newsletter', locale === 'en' ? 'lang-en' : 'lang-pt-pt'],
        emailMarketingConsent: {
          marketingState: 'SUBSCRIBED',
          marketingOptInLevel: 'SINGLE_OPT_IN',
        },
      },
    },
  )

  const userErrors = createData.customerCreate?.userErrors ?? []
  const alreadyExists = userErrors.some((e) => /already|taken/i.test(e.message ?? ''))
  if (userErrors.length > 0 && !alreadyExists) {
    throw new Error(userErrors[0]?.message || 'Shopify customerCreate error')
  }

  if (alreadyExists) {
    const lookupData = await adminGraphql<{
      customers?: {
        nodes?: {
          id?: string
          emailMarketingConsent?: { marketingState?: string } | null
        }[]
      }
    }>(
      `
        query NewsletterFindCustomer($query: String!) {
          customers(first: 1, query: $query) {
            nodes {
              id
              emailMarketingConsent {
                marketingState
              }
            }
          }
        }
      `,
      { query: `email:${email}` },
    )

    const existingCustomer = lookupData.customers?.nodes?.[0]
    const customerId = existingCustomer?.id
    const marketingState = existingCustomer?.emailMarketingConsent?.marketingState

    if (marketingState === 'SUBSCRIBED') {
      return { handled: true, alreadySubscribed: true }
    }

    if (customerId) {
      const updateData = await adminGraphql<{
        customerEmailMarketingConsentUpdate?: { userErrors?: { message?: string }[] }
      }>(
        `
          mutation NewsletterCustomerMarketingUpdate($input: CustomerEmailMarketingConsentUpdateInput!) {
            customerEmailMarketingConsentUpdate(input: $input) {
              customer { id }
              userErrors { field message }
            }
          }
        `,
        {
          input: {
            customerId,
            emailMarketingConsent: {
              marketingState: 'SUBSCRIBED',
              marketingOptInLevel: 'SINGLE_OPT_IN',
            },
          },
        },
      )

      const updateErrors = updateData.customerEmailMarketingConsentUpdate?.userErrors ?? []
      if (updateErrors.length > 0) {
        throw new Error(
          updateErrors[0]?.message || 'Shopify customerEmailMarketingConsentUpdate error',
        )
      }
    }
  }

  return { handled: true, alreadySubscribed: false }
}

async function notifyViaResend(email: string, locale: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return false

  const inbox = process.env.CONTACT_INBOX_EMAIL || 'apoio@marvelle.pt'
  const from = process.env.RESEND_FROM_EMAIL || 'Marvelle <onboarding@resend.dev>'

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    signal: AbortSignal.timeout(8000),
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [inbox],
      subject: `[Marvelle Newsletter] Nova subscrição: ${email}`,
      text: `Email: ${email}\nIdioma: ${locale}\nData: ${new Date().toISOString()}`,
    }),
  })

  if (!response.ok) {
    throw new Error(`Resend responded with ${response.status}`)
  }
  return true
}

export async function POST(request: Request) {
  const ip = getClientIp(request.headers)
  const limitResult = await checkRateLimit(`newsletter:${ip}`, NEWSLETTER_RATE_LIMIT)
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
    const body = raw as NewsletterPayload

    // Silently succeed on honeypot spam
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true, alreadySubscribed: false })
    }

    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const locale = body.locale === 'en' ? 'en' : 'pt-PT'

    if (!EMAIL_PATTERN.test(email) || email.length > 254) {
      return NextResponse.json({ ok: false, error: 'invalid_email' }, { status: 400 })
    }

    let provider: 'klaviyo' | 'shopify' | 'resend' | 'log' = 'log'
    let alreadySubscribed = false

    const klaviyoResult = await subscribeViaKlaviyo(email)
    if (klaviyoResult.handled) {
      provider = 'klaviyo'
      alreadySubscribed = klaviyoResult.alreadySubscribed
    } else {
      const shopifyResult = await subscribeViaShopifyAdmin(email, locale)
      if (shopifyResult.handled) {
        provider = 'shopify'
        alreadySubscribed = shopifyResult.alreadySubscribed
      } else if (await notifyViaResend(email, locale)) {
        provider = 'resend'
      } else if (process.env.NODE_ENV === 'production') {
        console.error('[newsletter] provider not configured in production', {
          provider,
          locale,
          timestamp: new Date().toISOString(),
        })
        return NextResponse.json({ ok: false, error: 'service_unavailable' }, { status: 503 })
      } else {
        console.info(
          '[newsletter] subscription recorded (configure KLAVIYO/SHOPIFY_ADMIN/RESEND to sync):',
          {
            provider,
            locale,
            timestamp: new Date().toISOString(),
          },
        )
      }
    }

    return NextResponse.json({ ok: true, alreadySubscribed })
  } catch (error) {
    console.error('[newsletter] failed to process subscription:', {
      error: error instanceof Error ? error.message : 'unknown_error',
    })
    return NextResponse.json({ ok: false, error: 'server_error' }, { status: 500 })
  }
}
