import { enUS, ptPT } from '@clerk/localizations'
import { ClerkProvider } from '@clerk/nextjs'
import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import type { ReactNode } from 'react'
import { CartDrawer } from '@/components/cart/CartDrawer'
import { CartProvider } from '@/components/cart/CartProvider'
import { LocaleProvider } from '@/components/i18n/LocaleProvider'
import {
  CookieConsentBanner,
  CookieConsentProvider,
} from '@/components/legal/CookieConsent'
import { AnnouncementBar } from '@/components/navigation/AnnouncementBar'
import { DesktopHeader } from '@/components/navigation/DesktopHeader'
import { MobileHeader } from '@/components/navigation/MobileHeader'
import { MobileThumbBar } from '@/components/navigation/MobileThumbBar'
import { OverlayProvider } from '@/components/navigation/OverlayProvider'
import { Footer } from '@/components/sections/Footer'
import { toHtmlLang, toOgLocale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { getLocale } from '@/lib/i18n/server'
import { getSiteSettings } from '@/lib/sanity/queries'
import { getSiteUrl } from '@/lib/site-url'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const dict = getDictionary(locale)

  return {
    metadataBase: new URL(getSiteUrl()),
    title: {
      default: dict.meta.titleDefault,
      template: '%s — Marvelle',
    },
    description: dict.meta.description,
    applicationName: 'Marvelle',
    keywords: [...dict.meta.keywords],
    openGraph: {
      title: dict.meta.titleDefault,
      description: dict.meta.description,
      siteName: 'Marvelle',
      locale: toOgLocale(locale),
      type: 'website',
    },
  }
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'light',
  themeColor: '#000000',
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale()
  const dict = getDictionary(locale)
  const settings = await getSiteSettings(locale)
  const campaigns = Array.from(
    new Map(
      settings.nav
        .flatMap((item) => item.banners)
        .map((banner) => [banner.title, banner]),
    ).values(),
  ).slice(0, 4)

  const canonicalSiteUrl = getSiteUrl().replace(/\/$/, '')
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${canonicalSiteUrl}/#organization`,
        name: 'Marvelle',
        url: canonicalSiteUrl,
        email: 'care@marvelle.com',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Rua de Miragaia 24',
          postalCode: '4050-387',
          addressLocality: 'Porto',
          addressCountry: 'PT',
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${canonicalSiteUrl}/#website`,
        url: canonicalSiteUrl,
        name: 'Marvelle',
        inLanguage: toHtmlLang(locale),
        publisher: { '@id': `${canonicalSiteUrl}/#organization` },
      },
    ],
  }

  return (
    <ClerkProvider
      dynamic
      localization={locale === 'en' ? enUS : ptPT}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      afterSignOutUrl="/"
      appearance={{
        variables: {
          colorPrimary: '#000000',
          colorBackground: '#ffffff',
          colorForeground: '#000000',
          colorMutedForeground: '#4a4a4a',
          borderRadius: '1.25rem',
          fontFamily: 'var(--font-inter), Inter, sans-serif',
        },
        elements: {
          cardBox:
            'rounded-[26px] overflow-hidden border border-black/10 bg-[#ffffff] shadow-[8px_8px_20px_#e5e5e5,-8px_-8px_20px_#ffffff]',
          card: 'rounded-none bg-[#ffffff] shadow-none',
          scrollBox: 'rounded-none bg-[#ffffff] shadow-none',
          pageScrollBox: 'rounded-none bg-[#ffffff]',
          navbarMobileMenuRow: 'rounded-none bg-[#ffffff] border-b border-black/10',
          footer: 'bg-[#ffffff] border-t border-black/10',
        },
      }}
    >
      <html lang={toHtmlLang(locale)} className={`${inter.variable} bg-background`}>
        <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(organizationJsonLd).replace(/</g, '\\u003c'),
            }}
          />
          <LocaleProvider initialLocale={locale}>
            <CookieConsentProvider>
              <a
                href="#main"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-foreground focus:px-4 focus:py-3 focus:text-xs focus:uppercase focus:tracking-[0.08em] focus:text-background"
              >
                {dict.common.skipToContent}
              </a>

              <CartProvider freeShippingThreshold={settings.freeShippingThreshold}>
                <OverlayProvider
                  mobileMenu={settings.mobileMenu}
                  announcementMessages={settings.announcementMessages}
                  campaigns={campaigns}
                >
                  <AnnouncementBar messages={settings.announcementMessages} />
                  <DesktopHeader nav={settings.nav} />
                  <MobileHeader />

                  <main id="main">{children}</main>

                  <Footer
                    footer={settings.footer}
                    currency={settings.currency}
                    region={settings.region}
                    locale={locale}
                  />

                  {/* Reserve room for the fixed thumb bar on mobile */}
                  <div
                    aria-hidden="true"
                    className="h-[calc(96px+env(safe-area-inset-bottom))] lg:hidden"
                  />

                  <MobileThumbBar />
                  <CartDrawer />
                  <CookieConsentBanner />
                </OverlayProvider>
              </CartProvider>
            </CookieConsentProvider>
          </LocaleProvider>
        </body>
      </html>
    </ClerkProvider>
  )
}
