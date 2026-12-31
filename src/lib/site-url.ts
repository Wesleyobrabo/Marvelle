/**
 * Resolves the canonical public origin for metadata and OpenGraph URLs.
 * Prefers an explicit NEXT_PUBLIC_SITE_URL, falling back to Vercel's system
 * hostnames in deployed environments and localhost during local development.
 */
export function getSiteUrl(): string {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_URL,
    'https://marvelle.pt',
  ]

  for (const raw of candidates) {
    const trimmed = raw?.trim().replace(/\/+$/, '')
    if (trimmed) {
      return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
    }
  }

  return 'https://marvelle.pt'
}
