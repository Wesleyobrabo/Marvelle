import { Plus } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { ContactForm } from '@/components/sections/ContactForm'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { getLocale } from '@/lib/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const dict = getDictionary(locale)
  return {
    title: dict.clientCare.metaTitle,
    description: dict.clientCare.metaDescription,
  }
}

const SUPPORT_PHONE = process.env.NEXT_PUBLIC_SUPPORT_PHONE?.trim() || null
const COMPANY_NIF = process.env.NEXT_PUBLIC_COMPANY_NIF?.trim() || null

export default async function ClientCarePage() {
  const locale = await getLocale()
  const isEn = locale === 'en'
  const t = getDictionary(locale).clientCare

  return (
    <div className="mx-auto w-full max-w-[900px] px-4 pb-20 pt-8 sm:px-6 lg:px-10 lg:pt-14">
      <header className="flex flex-col gap-4 border-b border-border pb-10">
        <p className="eyebrow flex items-center gap-2 text-muted-foreground">
          <span aria-hidden="true" className="size-1.5 bg-foreground" />
          {t.eyebrow}
        </p>
        <h1 className="text-balance text-4xl font-medium tracking-tight lg:text-5xl">
          {t.heading}
        </h1>
        <p className="max-w-[58ch] text-pretty text-sm leading-relaxed text-muted-foreground lg:text-base">
          {t.intro}
        </p>
      </header>

      <section
        id="shipping-returns"
        aria-labelledby="shipping-returns-heading"
        className="flex scroll-mt-24 flex-col gap-4 border-b border-border py-10"
      >
        <h2
          id="shipping-returns-heading"
          className="text-balance text-2xl font-medium tracking-tight"
        >
          {t.shippingHeading}
        </h2>
        <p className="max-w-[68ch] text-pretty text-sm leading-relaxed text-muted-foreground">
          {t.shippingP1}
        </p>
        <p className="max-w-[68ch] text-pretty text-sm leading-relaxed text-muted-foreground">
          {t.shippingP2Before}{' '}
          <a
            href="mailto:care@marvelle.com"
            className="inline-flex min-h-11 items-center text-foreground underline underline-offset-4"
          >
            care@marvelle.com
          </a>{' '}
          {t.shippingP2After}
        </p>
        <p className="text-sm text-muted-foreground">
          <Link
            href="/legal/refund-policy"
            className="inline-flex min-h-11 items-center text-foreground underline underline-offset-4"
          >
            {t.readRefundPolicy}
          </Link>
        </p>
      </section>

      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="flex scroll-mt-24 flex-col gap-4 border-b border-border py-10"
      >
        <h2 id="contact-heading" className="text-balance text-2xl font-medium tracking-tight">
          {t.contactHeading}
        </h2>
        <p className="max-w-[60ch] text-pretty text-sm leading-relaxed text-muted-foreground">
          {t.contactHours}
        </p>
        <div className="flex flex-col items-start gap-1">
          <a
            href="mailto:care@marvelle.com"
            className="inline-flex min-h-11 items-center text-sm text-foreground underline underline-offset-4 transition-colors duration-150 ease-editorial hover:text-muted-foreground"
          >
            care@marvelle.com
          </a>
          {SUPPORT_PHONE && (
            <a
              href={`tel:${SUPPORT_PHONE.replace(/\s+/g, '')}`}
              className="inline-flex min-h-11 items-center text-sm text-foreground underline underline-offset-4 transition-colors duration-150 ease-editorial hover:text-muted-foreground"
            >
              {SUPPORT_PHONE}
            </a>
          )}
          <p className="text-sm text-muted-foreground">
            Rua de Miragaia 24, 4050-387 Porto, Portugal
            {COMPANY_NIF ? ` · NIF ${COMPANY_NIF}` : ''}
          </p>
        </div>
        <ContactForm />
        <p className="text-sm leading-relaxed text-muted-foreground">
          {t.legalBeforePrivacy}{' '}
          <Link
            href="/legal/privacy-policy"
            className="inline-flex min-h-11 items-center text-foreground underline underline-offset-4"
          >
            {t.privacyPolicy}
          </Link>
          {t.legalBetween}{' '}
          <Link
            href="/legal/terms-of-service"
            className="inline-flex min-h-11 items-center text-foreground underline underline-offset-4"
          >
            {t.termsOfService}
          </Link>
          .
        </p>
      </section>

      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="flex scroll-mt-24 flex-col gap-4 py-10"
      >
        <h2 id="faq-heading" className="text-balance text-2xl font-medium tracking-tight">
          {t.faqHeading}
        </h2>
        <div className="flex flex-col border-t border-border">
          {t.faqs.map((faq) => (
            <details key={faq.question} className="group border-b border-border">
              <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 py-3 text-sm font-medium text-foreground [&::-webkit-details-marker]:hidden">
                {faq.question}
                <Plus
                  aria-hidden="true"
                  className="size-4 shrink-0 transition-transform duration-200 ease-editorial group-open:rotate-45"
                  strokeWidth={1.25}
                />
              </summary>
              <p className="max-w-[68ch] pb-5 text-pretty text-sm leading-relaxed text-muted-foreground">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          {t.stillQuestionBefore}{' '}
          <Link
            href="/account"
            className="inline-flex min-h-11 items-center text-foreground underline underline-offset-4"
          >
            {t.clientAccountsLink}
          </Link>
          .
        </p>
      </section>

      <section
        id="consumer-rights"
        aria-labelledby="consumer-rights-heading"
        className="flex scroll-mt-24 flex-col gap-4 border-t border-border pt-10"
      >
        <h2
          id="consumer-rights-heading"
          className="text-balance text-2xl font-medium tracking-tight"
        >
          {isEn
            ? 'Consumer Information & Dispute Resolution (Portugal / EU)'
            : 'Informação ao Consumidor & Resolução de Litígios (RAL)'}
        </h2>
        <p className="max-w-[68ch] text-pretty text-sm leading-relaxed text-muted-foreground">
          {isEn ? (
            <>
              In accordance with Portuguese Law no. 144/2015, in the event of a consumer dispute
              you may contact an Alternative Dispute Resolution entity, such as{' '}
              <a
                href="https://www.cicap.pt"
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground underline underline-offset-4"
              >
                CICAP — Porto Consumer Arbitration Court
              </a>
              . You also have access to the official Portuguese{' '}
              <a
                href="https://www.livroreclamacoes.pt/Inicio/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground underline underline-offset-4"
              >
                Electronic Complaints Book
              </a>
              .
            </>
          ) : (
            <>
              Nos termos da Lei n.º 144/2015, em caso de litígio de consumo o cliente pode recorrer
              a uma Entidade de Resolução Alternativa de Litígios de Consumo (RAL), nomeadamente o{' '}
              <a
                href="https://www.cicap.pt"
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground underline underline-offset-4"
              >
                CICAP — Tribunal Arbitral de Consumo do Porto
              </a>
              . Encontra-se igualmente disponível o{' '}
              <a
                href="https://www.livroreclamacoes.pt/Inicio/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground underline underline-offset-4"
              >
                Livro de Reclamações Eletrónico
              </a>
              .
            </>
          )}
        </p>
      </section>
    </div>
  )
}
