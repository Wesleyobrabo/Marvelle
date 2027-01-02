import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { type NextFetchEvent, type NextRequest, NextResponse } from 'next/server'
import { isUrlLocale, LOCALE_COOKIE, urlLocaleToLocale } from '@/lib/i18n/config'

const HAS_CLERK_KEYS = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
)

const isProtectedAccountRoute = createRouteMatcher([
  '/account(.*)',
  '/pt/account(.*)',
  '/en/account(.*)',
])

const BYPASS_PREFIXES = ['/api', '/_next', '/__clerk', '/sign-in', '/sign-up', '/monitoring']
const BYPASS_EXACT = new Set(['/robots.txt', '/sitemap.xml', '/manifest.webmanifest'])
const STATIC_FILE_RE = /\.[a-z0-9]+$/i

function shouldBypassLocaleRouting(pathname: string): boolean {
  if (BYPASS_EXACT.has(pathname)) return true
  if (STATIC_FILE_RE.test(pathname)) return true
  return BYPASS_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))
}

function handleLocaleRouting(req: NextRequest): NextResponse {
  const { pathname } = req.nextUrl
  if (shouldBypassLocaleRouting(pathname)) {
    return NextResponse.next()
  }

  const firstSegment = pathname.split('/')[1] ?? ''
  if (isUrlLocale(firstSegment)) {
    const response = NextResponse.next()
    const expectedLocale = urlLocaleToLocale(firstSegment)
    if (req.cookies.get(LOCALE_COOKIE)?.value !== expectedLocale) {
      response.cookies.set(LOCALE_COOKIE, expectedLocale, {
        path: '/',
        maxAge: 31536000,
        sameSite: 'lax',
        secure: req.nextUrl.protocol === 'https:',
      })
    }
    return response
  }

  const cookieLocale = req.cookies.get(LOCALE_COOKIE)?.value
  const preferredPrefix = cookieLocale === 'en' ? 'en' : 'pt'
  const targetUrl = req.nextUrl.clone()
  targetUrl.pathname = pathname === '/' ? `/${preferredPrefix}` : `/${preferredPrefix}${pathname}`
  return NextResponse.redirect(targetUrl, 307)
}

const clerkProxy = HAS_CLERK_KEYS
  ? clerkMiddleware(
      async (auth, req) => {
        if (isProtectedAccountRoute(req)) {
          const { userId } = await auth()
          if (!userId) {
            const signInUrl = new URL('/sign-in', req.url)
            signInUrl.searchParams.set(
              'redirect_url',
              req.nextUrl.pathname + req.nextUrl.search,
            )
            return NextResponse.redirect(signInUrl, 307)
          }
        }

        return handleLocaleRouting(req)
      },
      {
        frontendApiProxy: {
          enabled: Boolean(process.env.NEXT_PUBLIC_CLERK_PROXY_URL),
        },
        contentSecurityPolicy: {
          strict: false,
          directives: {
            'script-src': ['self', 'unsafe-inline', 'https://va.vercel-scripts.com'],
            'img-src': [
              'self',
              'data:',
              'blob:',
              'https://cdn.shopify.com',
              'https://cdn.sanity.io',
              'https://img.clerk.com',
              'https://images.clerk.dev',
            ],
            'connect-src': [
              'self',
              'https://*.myshopify.com',
              'https://vitals.vercel-insights.com',
              'https://va.vercel-scripts.com',
            ],
            'font-src': ['self', 'data:'],
            'media-src': ['self', 'https://cdn.sanity.io', 'https://cdn.shopify.com'],
            'object-src': ['none'],
            'base-uri': ['self'],
            'form-action': ['self', 'https://*.myshopify.com', 'https://*.shopify.com'],
            'frame-ancestors': ['self'],
          },
        },
      },
    )
  : null

export default function proxy(req: NextRequest, event: NextFetchEvent) {
  if (!clerkProxy) {
    return handleLocaleRouting(req)
  }
  return clerkProxy(req, event)
}

export const config = {
  matcher: [
    // Skip Next.js internals, revalidation webhook, Sentry tunnel and all static files, unless found in search params
    '/((?!_next|api/revalidate(?:/|$)|monitoring(?:/|$)|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes except revalidation webhook
    '/(api(?!/revalidate(?:/|$))|trpc)(.*)',
    // Always run for Clerk Frontend API proxy requests
    '/__clerk/(.*)',
  ],
}
