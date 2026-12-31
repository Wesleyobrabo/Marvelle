import { clerkMiddleware } from '@clerk/nextjs/server'

export default clerkMiddleware({
  frontendApiProxy: {
    enabled: Boolean(process.env.NEXT_PUBLIC_CLERK_PROXY_URL),
  },
  contentSecurityPolicy: {
    strict: true,
    directives: {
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
})

export const config = {
  matcher: [
    // Skip Next.js internals, revalidation webhook and all static files, unless found in search params
    '/((?!_next|api/revalidate(?:/|$)|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes except revalidation webhook
    '/(api(?!/revalidate(?:/|$))|trpc)(.*)',
    // Always run for Clerk Frontend API proxy requests
    '/__clerk/(.*)',
  ],
}
