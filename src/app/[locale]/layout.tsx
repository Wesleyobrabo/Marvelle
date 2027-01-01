import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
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
import {
  isUrlLocale,
  toHtmlLang,
  toOgLocale,
  URL_LOCALES,
  urlLocaleToLocale,
} from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { getSiteSettings } from '@/lib/sanity/queries'
import { getSiteUrl } from '@/lib/site-url'

export function generateStaticParams() {
  return URL_LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale: rawLocale } = await params
  if (!isUrlLocale(rawLocale)) return {}

  const locale = urlLocaleToLocale(rawLocale)
  const dict = getDictionary(locale)

  return {
    title: {
      default: dict.meta.titleDefault,
      template: '%s — Marvelle',
    },
    description: dict.meta.description,
    keywords: [...dict.meta.keywords],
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

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale: rawLocale } = await params
  if (!isUrlLocale(rawLocale)) {
    notFound()
  }

  const locale = urlLocaleToLocale(rawLocale)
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
  const socialUrls = (process.env.NEXT_PUBLIC_SOCIAL_URLS ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry) => /^https?:\/\//i.test(entry))

  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${canonicalSiteUrl}/#organization`,
        name: 'Marvelle',
        url: canonicalSiteUrl,
        logo: {
          '@type': 'ImageObject',
          url: `${canonicalSiteUrl}/brand/marvelle-mark-dark.png`,
        },
        email: 'care@marvelle.com',
        ...(socialUrls.length > 0 ? { sameAs: socialUrls } : {}),
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Rua José Gomes Ferreira 18',
          postalCode: '2720-225',
          addressLocality: 'Reboleira',
          addressCountry: 'PT',
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${canonicalSiteUrl}/#website`,
        url: `${canonicalSiteUrl}/${rawLocale}`,
        name: 'Marvelle',
        inLanguage: toHtmlLang(locale),
        publisher: { '@id': `${canonicalSiteUrl}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${canonicalSiteUrl}/${rawLocale}/search?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  }

  return (
    <>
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
                className="h-[calc(110px+env(safe-area-inset-bottom))] lg:hidden"
              />

              <MobileThumbBar />
              <CartDrawer />
              <CookieConsentBanner />
            </OverlayProvider>
          </CartProvider>
        </CookieConsentProvider>
      </LocaleProvider>
    </>
  )
}
