import type { Metadata } from 'next'
import { CartPageView } from '@/components/cart/CartPageView'
import { isUrlLocale, urlLocaleToLocale } from '@/lib/i18n/config'
import { resolveRouteLocale } from '@/lib/i18n/metadata'

type CartPageProps = {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: CartPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params
  if (!isUrlLocale(rawLocale)) return {}
  const locale = urlLocaleToLocale(rawLocale)
  const isEn = locale === 'en'
  return {
    title: isEn ? 'Bag' : 'Saco',
    description: isEn
      ? 'Review the items in your Marvelle bag and proceed to checkout.'
      : 'Reveja os artigos no seu saco Marvelle e avance para o checkout.',
    robots: { index: false, follow: false },
  }
}

export default async function CartPage({ params }: CartPageProps) {
  const { locale: rawLocale } = await params
  resolveRouteLocale(rawLocale)
  return <CartPageView />
}
