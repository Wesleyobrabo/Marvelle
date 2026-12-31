import { NextResponse } from 'next/server'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

type NewsletterPayload = {
  email?: unknown
  locale?: unknown
  website?: unknown // honeypot
}

async function subscribeViaKlaviyo(email: string): Promise<boolean> {
  const apiKey = process.env.KLAVIYO_API_KEY
  const listId = process.env.KLAVIYO_LIST_ID
  if (!apiKey || !listId) return false

  const response = await fetch('https://a.klaviyo.com/api/profile-subscription-bulk-create-jobs/', {
    method: 'POST',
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
  return true
}

async function subscribeViaShopifyAdmin(email: string, locale: string): Promise<boolean> {
  const domain = process.env.SHOPIFY_STORE_DOMAIN?.replace(/^https?:\/\//, '').replace(/\/$/, '')
  const adminToken = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN
  if (!domain || !adminToken) return false

  const apiVersion = process.env.SHOPIFY_API_VERSION ?? '2025-10'
  const response = await fetch(`https://${domain}/admin/api/${apiVersion}/graphql.json`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Access-Token': adminToken,
    },
    body: JSON.stringify({
      query: `
        mutation NewsletterCustomerCreate($input: CustomerInput!) {
          customerCreate(input: $input) {
            customer { id email }
            userErrors { field message }
          }
        }
      `,
      variables: {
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
    }),
  })

  if (!response.ok) {
    throw new Error(`Shopify Admin API responded with ${response.status}`)
  }
  return true
}

async function notifyViaResend(email: string, locale: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return false

  const inbox = process.env.CONTACT_INBOX_EMAIL || 'care@marvelle.com'
  const from = process.env.RESEND_FROM_EMAIL || 'Marvelle <onboarding@resend.dev>'

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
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
  try {
    const body = (await request.json()) as NewsletterPayload

    // Silently succeed on honeypot spam
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true, provider: 'filtered' })
    }

    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const locale = body.locale === 'en' ? 'en' : 'pt-PT'

    if (!EMAIL_PATTERN.test(email) || email.length > 254) {
      return NextResponse.json({ ok: false, error: 'invalid_email' }, { status: 400 })
    }

    let provider = 'log'
    if (await subscribeViaKlaviyo(email)) {
      provider = 'klaviyo'
    } else if (await subscribeViaShopifyAdmin(email, locale)) {
      provider = 'shopify'
    } else if (await notifyViaResend(email, locale)) {
      provider = 'resend'
    } else {
      console.info('[newsletter] subscription recorded (configure KLAVIYO/SHOPIFY_ADMIN/RESEND to sync):', {
        email,
        locale,
        timestamp: new Date().toISOString(),
      })
    }

    return NextResponse.json({ ok: true, provider })
  } catch (error) {
    console.error('[newsletter] failed to process subscription:', error)
    return NextResponse.json({ ok: false, error: 'server_error' }, { status: 500 })
  }
}
