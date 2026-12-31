import type { Metadata } from 'next'
import { CartPageView } from '@/components/cart/CartPageView'
import { getLocale } from '@/lib/i18n/server'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const isEn = locale === 'en'
  return {
    title: isEn ? 'Bag' : 'Saco',
    description: isEn
      ? 'Review the items in your Marvelle bag and proceed to checkout.'
      : 'Reveja os artigos no seu saco Marvelle e avance para o checkout.',
    robots: { index: false, follow: false },
  }
}

export default function CartPage() {
  return <CartPageView />
}
