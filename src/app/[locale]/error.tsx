'use client'

import * as Sentry from '@sentry/nextjs'
import Link from 'next/link'
import { useEffect } from 'react'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { buttonClasses } from '@/components/ui/button'
import { withLocalePath } from '@/lib/i18n/config'

export default function LocaleRouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const { locale, dict } = useLocale()
  const t = dict.error

  useEffect(() => {
    Sentry.captureException(error)
    console.error(error)
  }, [error])

  return (
    <div className="mx-auto flex min-h-[60svh] w-full max-w-[680px] flex-col items-center justify-center gap-5 px-6 py-20 text-center">
      <p className="eyebrow flex items-center gap-2 text-[#000000]">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ffb300]" />
        {t.eyebrow}
      </p>
      <h1 className="text-balance text-4xl font-medium tracking-tight text-[#000000] lg:text-5xl">
        {t.heading}
      </h1>
      <p className="max-w-[46ch] text-pretty text-sm leading-relaxed text-[#000000]/70">{t.copy}</p>
      {error.digest && (
        <p className="text-xs uppercase tracking-[0.08em] text-[#000000]/55">
          {t.referenceLabel} <span className="font-mono">{error.digest}</span>
        </p>
      )}
      <div className="mt-1 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className={buttonClasses({ className: 'mv-no-select' })}
        >
          {t.retry}
        </button>
        <Link
          href={withLocalePath('/', locale)}
          className={buttonClasses({ variant: 'outline', className: 'mv-no-select' })}
        >
          {t.home}
        </Link>
        <Link
          href={withLocalePath('/client-care', locale)}
          className={buttonClasses({ variant: 'outline', className: 'mv-no-select' })}
        >
          {t.clientCare}
        </Link>
      </div>
    </div>
  )
}
