'use client'

import * as Sentry from '@sentry/nextjs'
import { useEffect, useState } from 'react'
import { buttonClasses } from '@/components/ui/button'
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  type Locale,
  parseLocale,
  toHtmlLang,
} from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import './globals.css'

function readClientLocale(): Locale {
  if (typeof document === 'undefined') return DEFAULT_LOCALE
  const match = document.cookie.split('; ').find((entry) => entry.startsWith(`${LOCALE_COOKIE}=`))
  if (!match) return DEFAULT_LOCALE
  return parseLocale(decodeURIComponent(match.slice(LOCALE_COOKIE.length + 1)))
}

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const [locale, setLocale] = useState<Locale>(DEFAULT_LOCALE)

  useEffect(() => {
    setLocale(readClientLocale())
    Sentry.captureException(error)
    console.error(error)
  }, [error])

  const t = getDictionary(locale).error

  return (
    <html lang={toHtmlLang(locale)} className="bg-[#ffffff]">
      <body className="min-h-dvh bg-[#ffffff] font-sans text-[#000000] antialiased">
        <main className="mx-auto flex min-h-dvh w-full max-w-[680px] flex-col items-center justify-center gap-6 px-6 py-16 text-center">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLocale('pt-PT')}
              aria-pressed={locale === 'pt-PT'}
              className={buttonClasses({
                variant: locale === 'pt-PT' ? 'primary' : 'outline',
                size: 'sm',
                className: 'mv-no-select h-9 px-4 text-[11px]',
              })}
            >
              PT-PT
            </button>
            <button
              type="button"
              onClick={() => setLocale('en')}
              aria-pressed={locale === 'en'}
              className={buttonClasses({
                variant: locale === 'en' ? 'primary' : 'outline',
                size: 'sm',
                className: 'mv-no-select h-9 px-4 text-[11px]',
              })}
            >
              EN
            </button>
          </div>

          <p className="eyebrow flex items-center gap-2 text-[#000000]">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ffb300]" />
            {t.globalEyebrow}
          </p>

          <h1 className="text-balance text-4xl font-medium tracking-tight text-[#000000] lg:text-5xl">
            {t.globalHeading}
          </h1>

          <p className="max-w-[46ch] text-pretty text-sm leading-relaxed text-[#000000]/70">
            {t.globalCopy}
          </p>

          {error.digest && (
            <p className="text-xs uppercase tracking-[0.08em] text-[#000000]/55">
              {t.referenceLabel} <span className="font-mono">{error.digest}</span>
            </p>
          )}

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => reset()}
              className={buttonClasses({ className: 'mv-no-select' })}
            >
              {t.reload}
            </button>
            <a
              href="/"
              className={buttonClasses({ variant: 'outline', className: 'mv-no-select' })}
            >
              {t.home}
            </a>
          </div>
        </main>
      </body>
    </html>
  )
}
