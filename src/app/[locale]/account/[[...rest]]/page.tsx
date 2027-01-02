import { auth, currentUser } from '@clerk/nextjs/server'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AccountView } from '@/components/account/AccountView'
import { isUrlLocale, urlLocaleToLocale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { resolveRouteLocale } from '@/lib/i18n/metadata'
import { getCustomerAccountData } from '@/lib/shopify/customer'
import { getProducts } from '@/lib/shopify/queries'

export const dynamic = 'force-dynamic'

type AccountPageProps = {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: AccountPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params
  if (!isUrlLocale(rawLocale)) return {}
  const locale = urlLocaleToLocale(rawLocale)
  const dict = getDictionary(locale)
  return {
    title: dict.account.metaTitle,
    description: dict.account.metaDescription,
    robots: { index: false, follow: false },
  }
}

export default async function AccountPage({ params }: AccountPageProps) {
  const { locale: rawLocale } = await params
  const { urlLocale, locale } = resolveRouteLocale(rawLocale)
  const hasClerkKeys = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
  )
  if (!hasClerkKeys) {
    redirect(`/sign-in?redirect_url=/${urlLocale}/account`)
  }
  const { userId } = await auth()
  if (!userId) {
    redirect(`/sign-in?redirect_url=/${urlLocale}/account`)
  }
  const user = await currentUser()
  const verifiedEmail =
    user?.primaryEmailAddress?.verification?.status === 'verified'
      ? user.primaryEmailAddress.emailAddress
      : user?.emailAddresses.find((email) => email.verification?.status === 'verified')
          ?.emailAddress

  const [products, customerData] = await Promise.all([
    getProducts({ first: 100, locale }),
    getCustomerAccountData(verifiedEmail),
  ])

  return <AccountView products={products} customerData={customerData} />
}
