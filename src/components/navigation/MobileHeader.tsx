'use client'

import Link from 'next/link'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { Wordmark } from '@/components/ui/wordmark'
import { withLocalePath } from '@/lib/i18n/config'

/** Thin sticky mobile header: the centred wordmark only. All actions live in the thumb bar. */
export function MobileHeader() {
  const { locale, dict } = useLocale()

  return (
    <header className="sticky top-0 z-30 flex h-12 items-center justify-center border-b border-black/[0.06] bg-background/90 backdrop-blur-md lg:hidden">
      <Link
        href={withLocalePath('/', locale)}
        aria-label={dict.common.homeAria}
        className="mv-no-select inline-flex h-11 min-w-11 items-center justify-center rounded-full px-6 transition-transform duration-150 ease-editorial active:scale-[0.97]"
      >
        <Wordmark className="h-[22px]" />
      </Link>
    </header>
  )
}
