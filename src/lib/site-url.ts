/**
 * Resolves the canonical public origin for metadata and OpenGraph URLs.
 * Prefers an explicit NEXT_PUBLIC_SITE_URL, falling back to Vercel's system
 * hostnames in deployed environments and localhost during local development.
 */
export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL ||
    'http://localhost:3000'

  const trimmed = raw.trim().replace(/\/+$/, '')
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
}
