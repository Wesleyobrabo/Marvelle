import * as Sentry from '@sentry/nextjs'

const CONSENT_COOKIE = 'marvelle_consent'

function hasAnalyticsConsent(): boolean {
  if (typeof document === 'undefined') return false
  try {
    const match = document.cookie
      .split('; ')
      .find((entry) => entry.startsWith(`${CONSENT_COOKIE}=`))
    if (!match) return false
    const raw = decodeURIComponent(match.slice(CONSENT_COOKIE.length + 1))
    const params = new URLSearchParams(raw)
    return params.get('v') === '1' && params.get('analytics') === '1'
  } catch {
    return false
  }
}

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN

if (dsn) {
  Sentry.init({
    dsn,
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
    },
    tracesSampleRate: hasAnalyticsConsent() ? 0.1 : 0,
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 0,
  })
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart
