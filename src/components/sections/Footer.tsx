import Link from 'next/link'
import { LanguageSwitcher } from '@/components/i18n/LanguageSwitcher'
import { CookiePreferencesButton } from '@/components/legal/CookieConsent'
import { Wordmark } from '@/components/ui/wordmark'
import { DEFAULT_LOCALE, type Locale, withLocalePath } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import type { FooterColumn, SiteSettings } from '@/lib/sanity/types'
import { FooterMobileAccordion } from './FooterMobileAccordion'
import { NewsletterForm } from './NewsletterForm'
import { RegionSwitcher } from './RegionSwitcher'

function FooterLinks({ column, locale }: { column: FooterColumn; locale: Locale }) {
  return (
    <ul className="flex flex-col">
      {column.links.map((link) => (
        <li key={`${column.title}-${link.href}-${link.label}`}>
          <Link
            href={withLocalePath(link.href, locale)}
            className="inline-flex h-11 items-center text-sm text-foreground transition-colors duration-150 ease-editorial hover:text-muted-foreground"
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  )
}

function FooterColumnBlock({ column, locale }: { column: FooterColumn; locale: Locale }) {
  return (
    <div className="hidden lg:block">
      <p className="eyebrow flex items-center gap-2 text-[#ffb300]">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ffb300]" />
        {column.title}
      </p>
      <div className="mt-3">
        <FooterLinks column={column} locale={locale} />
      </div>
    </div>
  )
}

export function Footer({
  footer,
  currency,
  region,
  locale = DEFAULT_LOCALE,
}: {
  footer: SiteSettings['footer']
  currency: string
  region: string
  locale?: Locale
}) {
  const dict = getDictionary(locale)

  return (
    <footer className="border-t border-white/15 bg-[#000000] text-[#ffffff]">
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10">
        {/* Newsletter */}
        <div className="grid gap-8 border-b border-white/15 py-12 lg:grid-cols-2 lg:items-end lg:gap-16 lg:py-16">
          <div className="flex max-w-[540px] flex-col gap-3">
            <p className="eyebrow flex items-center gap-2 text-[#ffb300]">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ffb300]" />
              {dict.newsletter.eyebrow}
            </p>
            <h2 className="text-balance text-2xl font-medium tracking-tight text-[#ffffff] lg:text-3xl">
              {footer.newsletterTitle}
            </h2>
            <p className="text-pretty text-sm leading-relaxed text-white/75">
              {footer.newsletterText}
            </p>
          </div>
          <NewsletterForm />
        </div>

        {/* Links */}
        <div className="grid gap-x-8 py-8 lg:grid-cols-12 lg:py-14">
          <div className="hidden lg:col-span-4 lg:flex lg:flex-col lg:gap-4">
            <Link
              href={withLocalePath('/', locale)}
              aria-label={dict.common.homeAria}
              className="inline-flex h-11 w-fit items-center text-[#ffffff]"
            >
              <Wordmark className="h-[26px]" />
            </Link>
            <p className="max-w-[32ch] text-sm leading-relaxed text-white/75">
              {dict.footer.tagline}
            </p>
          </div>
          <div className="lg:col-span-8 lg:grid lg:grid-cols-3 lg:gap-8 [&_a]:text-[#ffffff] [&_a:hover]:text-[#ffb300] [&_p]:text-[#ffb300] [&_button]:text-[#ffffff]">
            <FooterMobileAccordion columns={footer.columns} locale={locale} />
            {footer.columns.map((column) => (
              <FooterColumnBlock key={column.title} column={column} locale={locale} />
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-3 border-t border-white/15 pb-12 pt-5 sm:flex-row sm:items-center sm:justify-between lg:py-5">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <p className="text-[11px] uppercase tracking-[0.08em] text-white/65">
              © {new Date().getFullYear()} Marvelle. {dict.common.allRightsReserved}
            </p>
            <a
              href="https://www.livroreclamacoes.pt/Inicio/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center text-[11px] font-medium uppercase tracking-[0.08em] text-white/80 underline underline-offset-4 transition-colors duration-150 ease-editorial hover:text-[#ffb300]"
            >
              {locale === 'en' ? 'Complaints Book (PT)' : 'Livro de Reclamações'}
            </a>
            <CookiePreferencesButton className="text-white/80 hover:text-[#ffb300]" />
          </div>
          <div className="flex flex-wrap items-center gap-4 [&_button]:text-[#ffffff]">
            <LanguageSwitcher variant="footer" />
            <span className="text-[11px] uppercase tracking-[0.08em] text-white/65">
              {dict.common.pricesIn} {currency}
            </span>
            <RegionSwitcher currency={currency} region={region} />
          </div>
        </div>
      </div>
    </footer>
  )
}
