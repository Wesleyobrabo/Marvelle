import type { Metadata } from 'next'
import { PolicyDocument } from '@/components/legal/PolicyDocument'
import { isUrlLocale, toOgLocale, urlLocaleToLocale, withLocalePath } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { buildLocalizedAlternates, resolveRouteLocale } from '@/lib/i18n/metadata'
import { getPrivacyPolicy } from '@/lib/legal/policies'

type PolicyPageProps = {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: PolicyPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params
  if (!isUrlLocale(rawLocale)) return {}
  const locale = urlLocaleToLocale(rawLocale)
  const policy = getPrivacyPolicy(locale)
  return {
    title: policy.title,
    description: policy.summary,
    alternates: buildLocalizedAlternates('/legal/privacy-policy', locale),
    openGraph: {
      title: `${policy.title} — Marvelle`,
      description: policy.summary,
      locale: toOgLocale(locale),
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
    },
  }
}

export default async function PrivacyPolicyPage({ params }: PolicyPageProps) {
  const { locale: rawLocale } = await params
  const { locale } = resolveRouteLocale(rawLocale)
  const dict = getDictionary(locale)
  const policy = getPrivacyPolicy(locale)
  return (
    <PolicyDocument
      locale={locale}
      document={policy}
      companions={[
        { label: dict.legal.refundPolicy, href: withLocalePath('/legal/refund-policy', locale) },
        {
          label: dict.legal.termsOfService,
          href: withLocalePath('/legal/terms-of-service', locale),
        },
      ]}
    />
  )
}
