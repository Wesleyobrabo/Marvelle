'use client'

import { usePathname, useRouter } from 'next/navigation'
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from 'react'
import { LOCALE_COOKIE, type Locale, toHtmlLang, withLocalePath } from '@/lib/i18n/config'
import { type Dictionary, getDictionary } from '@/lib/i18n/dictionaries'

type LocaleContextValue = {
  locale: Locale
  dict: Dictionary
  isPending: boolean
  setLocale: (next: Locale) => void
}

const LocaleContext = createContext<LocaleContextValue | null>(null)

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext)
  if (!ctx) {
    throw new Error('useLocale must be used inside LocaleProvider')
  }
  return ctx
}

export function LocaleProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale
  children: ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [locale, setLocaleState] = useState<Locale>(initialLocale)
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    setLocaleState(initialLocale)
    document.documentElement.lang = toHtmlLang(initialLocale)
  }, [initialLocale])

  const setLocale = useCallback(
    (next: Locale) => {
      if (next === locale) return
      setLocaleState(next)
      const secure =
        typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : ''
      document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax${secure}`
      document.documentElement.lang = toHtmlLang(next)

      const currentPath = pathname || (typeof window !== 'undefined' ? window.location.pathname : '/')
      const search = typeof window !== 'undefined' ? window.location.search : ''
      const hash = typeof window !== 'undefined' ? window.location.hash : ''
      const nextUrl = `${withLocalePath(currentPath, next)}${search}${hash}`

      startTransition(() => {
        router.push(nextUrl)
      })
    },
    [locale, pathname, router],
  )

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      dict: getDictionary(locale),
      isPending,
      setLocale,
    }),
    [locale, isPending, setLocale],
  )

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}
