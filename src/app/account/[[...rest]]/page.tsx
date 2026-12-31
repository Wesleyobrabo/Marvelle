import type { Metadata } from 'next'
import { AccountView } from '@/components/account/AccountView'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { getLocale } from '@/lib/i18n/server'
import { getProducts } from '@/lib/shopify/queries'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const dict = getDictionary(locale)
  return {
    title: dict.account.metaTitle,
    description: dict.account.metaDescription,
    robots: { index: false, follow: false },
  }
}

export default async function AccountPage() {
  const locale = await getLocale()
  const products = await getProducts({ first: 12, locale })
  return <AccountView products={products} />
}
