import type { Metadata } from 'next'
import { HomeSections } from '@/components/sections/HomeSections'
import { isUrlLocale, toOgLocale, urlLocaleToLocale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { buildLocalizedAlternates, resolveRouteLocale } from '@/lib/i18n/metadata'
import { getHomeSections } from '@/lib/sanity/queries'

type HomePageProps = {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params
  if (!isUrlLocale(rawLocale)) return {}
  const locale = urlLocaleToLocale(rawLocale)
  const dict = getDictionary(locale)

  return {
    title: dict.meta.titleDefault,
    description: dict.meta.description,
    alternates: buildLocalizedAlternates('/', locale),
    openGraph: {
      title: dict.meta.titleDefault,
      description: dict.meta.description,
      siteName: 'Marvelle',
      locale: toOgLocale(locale),
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
    },
  }
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale: rawLocale } = await params
  const { locale } = resolveRouteLocale(rawLocale)
  const sections = await getHomeSections(locale)

  return <HomeSections sections={sections} locale={locale} />
}
