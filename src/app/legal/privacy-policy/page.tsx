import type { Metadata } from 'next'
import { PolicyDocument } from '@/components/legal/PolicyDocument'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { getLocale } from '@/lib/i18n/server'
import { privacyPolicy } from '@/lib/legal/policies'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const dict = getDictionary(locale)
  return {
    title: dict.legal.privacyPolicy,
    description:
      locale === 'en'
        ? privacyPolicy.summary
        : 'Como a Marvelle recolhe, utiliza e protege os seus dados pessoais em conformidade com o RGPD.',
  }
}

export default async function PrivacyPolicyPage() {
  const locale = await getLocale()
  const dict = getDictionary(locale)
  const isEn = locale === 'en'
  return (
    <PolicyDocument
      locale={locale}
      document={{
        ...privacyPolicy,
        eyebrow: isEn ? 'Legal' : 'Legal · RGPD',
        title: dict.legal.privacyPolicy,
        summary: isEn
          ? privacyPolicy.summary
          : 'Como a Marvelle recolhe, utiliza e protege os seus dados pessoais em conformidade com o RGPD.',
      }}
      companions={[
        { label: dict.legal.refundPolicy, href: '/legal/refund-policy' },
        { label: dict.legal.termsOfService, href: '/legal/terms-of-service' },
      ]}
    />
  )
}
