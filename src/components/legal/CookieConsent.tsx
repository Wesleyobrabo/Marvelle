'use client'

import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import Link from 'next/link'
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { buttonClasses } from '@/components/ui/button'
import { withLocalePath } from '@/lib/i18n/config'
import { cn } from '@/lib/utils'

const CONSENT_COOKIE = 'marvelle_consent'
const CONSENT_MAX_AGE = 60 * 60 * 24 * 180 // 180 days

export type ConsentPreferences = {
  necessary: true
  analytics: boolean
  marketing: boolean
}

type CookieConsentContextValue = {
  consent: ConsentPreferences | null
  isBannerOpen: boolean
  openPreferences: () => void
  acceptAll: () => void
  rejectNonEssential: () => void
  savePreferences: (prefs: { analytics: boolean; marketing: boolean }) => void
}

const CookieConsentContext = createContext<CookieConsentContextValue | null>(null)

export function useCookieConsent(): CookieConsentContextValue {
  const ctx = useContext(CookieConsentContext)
  if (!ctx) {
    throw new Error('useCookieConsent must be used inside CookieConsentProvider')
  }
  return ctx
}

function readConsentCookie(): ConsentPreferences | null {
  if (typeof document === 'undefined') return null
  const match = document.cookie.split('; ').find((entry) => entry.startsWith(`${CONSENT_COOKIE}=`))
  if (!match) return null

  const raw = decodeURIComponent(match.slice(CONSENT_COOKIE.length + 1))
  const params = new URLSearchParams(raw)
  if (params.get('v') !== '1') return null

  return {
    necessary: true,
    analytics: params.get('analytics') === '1',
    marketing: params.get('marketing') === '1',
  }
}

function writeConsentCookie(prefs: ConsentPreferences): void {
  const value = `v=1&analytics=${prefs.analytics ? '1' : '0'}&marketing=${prefs.marketing ? '1' : '0'}`
  const secure =
    typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(value)}; path=/; max-age=${CONSENT_MAX_AGE}; SameSite=Lax${secure}`
}

export function CookieConsentProvider({ children }: { children: ReactNode }) {
  const [consent, setConsent] = useState<ConsentPreferences | null>(null)
  const [hydrated, setHydrated] = useState(false)
  const [isBannerOpen, setIsBannerOpen] = useState(false)

  useEffect(() => {
    const existing = readConsentCookie()
    setConsent(existing)
    setIsBannerOpen(existing === null)
    setHydrated(true)
  }, [])

  const persist = useCallback((next: ConsentPreferences) => {
    writeConsentCookie(next)
    setConsent(next)
    setIsBannerOpen(false)
  }, [])

  const acceptAll = useCallback(() => {
    persist({ necessary: true, analytics: true, marketing: true })
  }, [persist])

  const rejectNonEssential = useCallback(() => {
    persist({ necessary: true, analytics: false, marketing: false })
  }, [persist])

  const savePreferences = useCallback(
    (prefs: { analytics: boolean; marketing: boolean }) => {
      persist({ necessary: true, analytics: prefs.analytics, marketing: prefs.marketing })
    },
    [persist],
  )

  const openPreferences = useCallback(() => {
    setIsBannerOpen(true)
  }, [])

  const value = useMemo<CookieConsentContextValue>(
    () => ({
      consent,
      isBannerOpen: hydrated && isBannerOpen,
      openPreferences,
      acceptAll,
      rejectNonEssential,
      savePreferences,
    }),
    [
      consent,
      hydrated,
      isBannerOpen,
      openPreferences,
      acceptAll,
      rejectNonEssential,
      savePreferences,
    ],
  )

  return (
    <CookieConsentContext.Provider value={value}>
      {children}
      {process.env.NODE_ENV === 'production' && consent?.analytics && (
        <>
          <Analytics />
          <SpeedInsights />
        </>
      )}
    </CookieConsentContext.Provider>
  )
}

export function CookiePreferencesButton({ className }: { className?: string }) {
  const { openPreferences } = useCookieConsent()
  const { locale } = useLocale()
  const label = locale === 'en' ? 'Cookie preferences' : 'Preferências de cookies'

  return (
    <button
      type="button"
      onClick={openPreferences}
      className={cn(
        'mv-no-select inline-flex h-11 items-center text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground underline underline-offset-4 transition-colors duration-150 ease-editorial hover:text-foreground',
        className,
      )}
    >
      {label}
    </button>
  )
}

export function CookieConsentBanner() {
  const { consent, isBannerOpen, acceptAll, rejectNonEssential, savePreferences } =
    useCookieConsent()
  const { locale } = useLocale()
  const isEn = locale === 'en'

  const [showDetails, setShowDetails] = useState(false)
  const [analytics, setAnalytics] = useState(consent?.analytics ?? false)
  const [marketing, setMarketing] = useState(consent?.marketing ?? false)

  useEffect(() => {
    if (consent) {
      setAnalytics(consent.analytics)
      setMarketing(consent.marketing)
    }
  }, [consent])

  if (!isBannerOpen) return null

  return (
    <aside
      role="dialog"
      aria-label={isEn ? 'Cookie preferences' : 'Preferências de cookies'}
      className="fixed inset-x-3 bottom-[calc(110px+env(safe-area-inset-bottom))] z-50 rounded-[24px] border border-foreground bg-background p-5 shadow-lg sm:inset-x-auto sm:right-6 sm:w-[440px] sm:p-6 lg:bottom-6"
    >
      <div className="flex flex-col gap-3">
        <p className="eyebrow flex items-center gap-2 text-foreground">
          <span aria-hidden="true" className="size-1.5 bg-foreground" />
          {isEn ? 'Cookies & Privacy (GDPR)' : 'Cookies & Privacidade (RGPD)'}
        </p>
        <p className="text-pretty text-xs leading-relaxed text-muted-foreground">
          {isEn ? (
            <>
              We use essential cookies to keep your bag, language and session working. With your
              permission, we also use analytics cookies to improve the store. Read our{' '}
              <Link
                href={withLocalePath('/legal/privacy-policy', locale)}
                className="text-foreground underline underline-offset-4"
              >
                Privacy Policy
              </Link>
              .
            </>
          ) : (
            <>
              Utilizamos cookies essenciais para manter o seu saco, idioma e sessão a funcionar. Com
              o seu consentimento, utilizamos também cookies de análise para melhorar a loja.
              Consulte a nossa{' '}
              <Link
                href={withLocalePath('/legal/privacy-policy', locale)}
                className="text-foreground underline underline-offset-4"
              >
                Política de Privacidade
              </Link>
              .
            </>
          )}
        </p>

        {showDetails && (
          <div className="mt-1 flex flex-col gap-3 border-y border-border py-3 text-xs">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-medium text-foreground">
                  {isEn ? 'Essential cookies' : 'Cookies essenciais'}
                </p>
                <p className="text-muted-foreground">
                  {isEn
                    ? 'Required for cart, checkout, authentication and language.'
                    : 'Necessários para o saco, checkout, autenticação e idioma.'}
                </p>
              </div>
              <span className="eyebrow shrink-0 text-[10px] text-muted-foreground">
                {isEn ? 'Always on' : 'Sempre ativos'}
              </span>
            </div>

            <label className="flex cursor-pointer items-start justify-between gap-4">
              <div>
                <p className="font-medium text-foreground">{isEn ? 'Analytics' : 'Análise'}</p>
                <p className="text-muted-foreground">
                  {isEn
                    ? 'Helps us understand performance and improve the experience.'
                    : 'Ajuda-nos a medir o desempenho e melhorar a experiência.'}
                </p>
              </div>
              <input
                type="checkbox"
                checked={analytics}
                onChange={(event) => setAnalytics(event.target.checked)}
                className="mt-1 size-4 accent-foreground"
              />
            </label>

            <label className="flex cursor-pointer items-start justify-between gap-4">
              <div>
                <p className="font-medium text-foreground">Marketing</p>
                <p className="text-muted-foreground">
                  {isEn
                    ? 'Used to measure campaigns and show relevant offers.'
                    : 'Utilizados para medir campanhas e apresentar sugestões relevantes.'}
                </p>
              </div>
              <input
                type="checkbox"
                checked={marketing}
                onChange={(event) => setMarketing(event.target.checked)}
                className="mt-1 size-4 accent-foreground"
              />
            </label>
          </div>
        )}

        <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          {showDetails ? (
            <>
              <button
                type="button"
                onClick={() => savePreferences({ analytics, marketing })}
                className={buttonClasses({ size: 'sm', className: 'mv-no-select flex-1' })}
              >
                {isEn ? 'Save preferences' : 'Guardar preferências'}
              </button>
              <button
                type="button"
                onClick={rejectNonEssential}
                className={buttonClasses({
                  variant: 'outline',
                  size: 'sm',
                  className: 'mv-no-select flex-1',
                })}
              >
                {isEn ? 'Essential only' : 'Apenas essenciais'}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={acceptAll}
                className={buttonClasses({ size: 'sm', className: 'mv-no-select flex-1' })}
              >
                {isEn ? 'Accept all' : 'Aceitar tudo'}
              </button>
              <button
                type="button"
                onClick={rejectNonEssential}
                className={buttonClasses({
                  variant: 'outline',
                  size: 'sm',
                  className: 'mv-no-select flex-1',
                })}
              >
                {isEn ? 'Essential only' : 'Apenas essenciais'}
              </button>
              <button
                type="button"
                onClick={() => setShowDetails(true)}
                className={buttonClasses({
                  variant: 'outline',
                  size: 'sm',
                  className: 'mv-no-select w-full',
                })}
              >
                {isEn ? 'Customize' : 'Personalizar'}
              </button>
            </>
          )}
        </div>
      </div>
    </aside>
  )
}
