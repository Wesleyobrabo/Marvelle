import type { Metadata } from 'next'
import { AccountView } from '@/components/account/AccountView'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { getLocale } from '@/lib/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const dict = getDictionary(locale)
  return {
    title: dict.account.metaTitle,
    description: dict.account.metaDescription,
  }
}

export default function AccountPage() {
  return <AccountView />
}
