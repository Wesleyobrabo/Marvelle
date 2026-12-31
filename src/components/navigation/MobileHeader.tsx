'use client'

import Link from 'next/link'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { Wordmark } from '@/components/ui/wordmark'
import { withLocalePath } from '@/lib/i18n/config'

/** Thin mobile header: the centred wordmark only. All actions live in the thumb bar. */
export function MobileHeader() {
  const { locale, dict } = useLocale()

  return (
    <header className="flex h-14 items-center justify-center border-b border-border bg-background lg:hidden">
      <Link
        href={withLocalePath('/', locale)}
        aria-label={dict.common.homeAria}
        className="inline-flex h-11 items-center justify-center px-6"
      >
        <Wordmark className="h-[26px]" />
      </Link>
    </header>
  )
}
