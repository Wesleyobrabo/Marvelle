import type { Metadata } from 'next'
import { PolicyDocument } from '@/components/legal/PolicyDocument'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { getLocale } from '@/lib/i18n/server'
import { refundPolicy } from '@/lib/legal/policies'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const dict = getDictionary(locale)
  return {
    title: dict.legal.refundPolicy,
    description:
      locale === 'en'
        ? refundPolicy.summary
        : 'Devoluções em 30 dias, direito legal de livre resolução em 14 dias na UE e reembolsos sem fricção.',
  }
}

export default async function RefundPolicyPage() {
  const locale = await getLocale()
  const dict = getDictionary(locale)
  const isEn = locale === 'en'
  return (
    <PolicyDocument
      locale={locale}
      document={{
        ...refundPolicy,
        eyebrow: isEn ? 'Legal' : 'Legal · Encomendas',
        title: dict.legal.refundPolicy,
        summary: isEn
          ? refundPolicy.summary
          : 'Devoluções em 30 dias, direito legal de livre resolução em 14 dias na UE e reembolsos sem fricção.',
      }}
      companions={[
        { label: dict.legal.privacyPolicy, href: '/legal/privacy-policy' },
        { label: dict.legal.termsOfService, href: '/legal/terms-of-service' },
      ]}
    />
  )
}
