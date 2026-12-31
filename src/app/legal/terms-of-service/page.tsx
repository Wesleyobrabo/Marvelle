import type { Metadata } from 'next'
import { PolicyDocument } from '@/components/legal/PolicyDocument'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { getLocale } from '@/lib/i18n/server'
import { termsOfService } from '@/lib/legal/policies'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const dict = getDictionary(locale)
  return {
    title: dict.legal.termsOfService,
    description:
      locale === 'en'
        ? termsOfService.summary
        : 'Termos e condições aplicáveis à utilização da loja online Marvelle e às compras efetuadas em Portugal e na UE.',
  }
}

export default async function TermsOfServicePage() {
  const locale = await getLocale()
  const dict = getDictionary(locale)
  const isEn = locale === 'en'
  return (
    <PolicyDocument
      locale={locale}
      document={{
        ...termsOfService,
        eyebrow: isEn ? 'Legal' : 'Legal · Condições',
        title: dict.legal.termsOfService,
        summary: isEn
          ? termsOfService.summary
          : 'Termos e condições aplicáveis à utilização da loja online Marvelle e às compras efetuadas em Portugal e na UE.',
      }}
      companions={[
        { label: dict.legal.privacyPolicy, href: '/legal/privacy-policy' },
        { label: dict.legal.refundPolicy, href: '/legal/refund-policy' },
      ]}
    />
  )
}
