import { cookies } from 'next/headers'
import { cache } from 'react'
import { LOCALE_COOKIE, parseLocale, type Locale } from './config'

export const getLocale = cache(async (): Promise<Locale> => {
  const cookieStore = await cookies()
  return parseLocale(cookieStore.get(LOCALE_COOKIE)?.value)
})
