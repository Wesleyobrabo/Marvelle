import { NextResponse } from 'next/server'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

type ContactPayload = {
  name?: unknown
  email?: unknown
  orderNumber?: unknown
  message?: unknown
  locale?: unknown
  website?: unknown // honeypot
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ContactPayload

    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true, provider: 'filtered' })
    }

    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const orderNumber = typeof body.orderNumber === 'string' ? body.orderNumber.trim().slice(0, 60) : ''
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

    const resendKey = process.env.RESEND_API_KEY
    let provider = 'log'

    if (resendKey) {
      const inbox = process.env.CONTACT_INBOX_EMAIL || 'care@marvelle.com'
      const from = process.env.RESEND_FROM_EMAIL || 'Marvelle Client Care <onboarding@resend.dev>'

      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [inbox],
          reply_to: email,
          subject: `[Marvelle Apoio] ${name}${orderNumber ? ` · Encomenda ${orderNumber}` : ''}`,
          text: [
            `Nome: ${name}`,
            `Email: ${email}`,
            orderNumber ? `Encomenda: ${orderNumber}` : null,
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
    } else {
      console.info('[contact] message received (configure RESEND_API_KEY to forward to inbox):', {
        name,
        email,
        orderNumber: orderNumber || undefined,
        locale,
        messageLength: message.length,
        timestamp: new Date().toISOString(),
      })
    }

    return NextResponse.json({ ok: true, provider })
  } catch (error) {
    console.error('[contact] failed to process message:', error)
    return NextResponse.json({ ok: false, error: 'server_error' }, { status: 500 })
  }
}
