import { HomeSections } from '@/components/sections/HomeSections'
import { getLocale } from '@/lib/i18n/server'
import { getHomeSections } from '@/lib/sanity/queries'

export default async function HomePage() {
  const locale = await getLocale()
  const sections = await getHomeSections(locale)

  return <HomeSections sections={sections} />
}
