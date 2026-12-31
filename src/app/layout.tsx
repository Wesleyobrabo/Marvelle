import { ptPT } from '@clerk/localizations'
import { ClerkProvider } from '@clerk/nextjs'
import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import type { ReactNode } from 'react'
import { DEFAULT_LOCALE, toHtmlLang, toOgLocale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { getSiteUrl } from '@/lib/site-url'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const defaultDict = getDictionary(DEFAULT_LOCALE)

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: defaultDict.meta.titleDefault,
    template: '%s — Marvelle',
  },
  description: defaultDict.meta.description,
  applicationName: 'Marvelle',
  keywords: [...defaultDict.meta.keywords],
  openGraph: {
    title: defaultDict.meta.titleDefault,
    description: defaultDict.meta.description,
    siteName: 'Marvelle',
    locale: toOgLocale(DEFAULT_LOCALE),
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'light',
  themeColor: '#000000',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <ClerkProvider
      localization={ptPT}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      afterSignOutUrl="/pt"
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
      <html lang={toHtmlLang(DEFAULT_LOCALE)} className={`${inter.variable} bg-background`}>
        <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
          {children}
        </body>
      </html>
    </ClerkProvider>
  )
}
