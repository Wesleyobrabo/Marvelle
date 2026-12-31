import { ExternalLink, Plus } from 'lucide-react'
import Link from 'next/link'
import { DEFAULT_LOCALE, withLocalePath, type Locale } from '@/lib/i18n/config'
import {
  LEGAL_ENTITY,
  type PolicyBlock,
  type PolicyDocument as PolicyDocumentData,
  type PolicySection,
} from '@/lib/legal/policies'

const LINK_PATTERN = /([\w.+-]+@[\w-]+(?:\.[\w-]+)+|https:\/\/[^\s),;]+)/g

const SUPPORT_PHONE = process.env.NEXT_PUBLIC_SUPPORT_PHONE?.trim() || null

const CONTACT_LINKS = [
  { href: `mailto:${LEGAL_ENTITY.email}`, label: LEGAL_ENTITY.email },
  ...(SUPPORT_PHONE
    ? [{ href: `tel:${SUPPORT_PHONE.replace(/\s+/g, '')}`, label: SUPPORT_PHONE }]
    : []),
]

function renderText(text: string) {
  let offset = 0
  return text.split(LINK_PATTERN).map((part) => {
    const start = offset
    offset += part.length
    const isUrl = part.startsWith('https://')
    const isEmail = !isUrl && /^[\w.+-]+@[\w-]+(?:\.[\w-]+)+$/.test(part)
    if (!isUrl && !isEmail) return part
    if (isUrl) {
      const clean = part.replace(/\.$/, '')
      const trailingDot = part.endsWith('.') ? '.' : ''
      return (
        <span key={`url-${start}-${clean}`}>
          <a
            href={clean}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-foreground underline underline-offset-4 transition-colors duration-150 ease-editorial hover:text-foreground/60"
          >
            {clean.replace(/^https:\/\//, '')}
          </a>
          {trailingDot}
        </span>
      )
    }
    return (
      <a
        key={`mail-${start}-${part}`}
        href={`mailto:${part}`}
        className="font-medium text-foreground underline underline-offset-4 transition-colors duration-150 ease-editorial hover:text-foreground/60"
      >
        {part}
      </a>
    )
  })
}

function ContentsList({ sections }: { sections: PolicySection[] }) {
  return (
    <ul className="flex flex-col">
      {sections.map((section) => (
        <li key={section.id}>
          <a
            href={`#${section.id}`}
            className="inline-flex min-h-11 items-center text-sm leading-snug text-foreground/70 transition-colors duration-150 ease-editorial hover:text-foreground lg:min-h-0 lg:py-1.5"
          >
            {section.heading}
          </a>
        </li>
      ))}
    </ul>
  )
}

function PolicyBlockView({ block }: { block: PolicyBlock }) {
  if (block.type === 'paragraph') {
    return (
      <p className="text-pretty text-sm leading-relaxed text-foreground/80 lg:text-base lg:leading-7">
        {renderText(block.text)}
      </p>
    )
  }

  return (
    <ul className="flex flex-col gap-2.5">
      {block.items.map((item) => (
        <li
          key={`${item.label ?? ''}-${item.text.slice(0, 48)}`}
          className="relative pl-5 text-pretty text-sm leading-relaxed text-foreground/80 lg:text-base lg:leading-7"
        >
          <span
            aria-hidden="true"
            className="absolute left-0 top-[0.62em] size-1 bg-foreground/70 lg:top-[0.72em]"
          />
          {item.label ? (
            <>
              <span className="font-medium text-foreground">{item.label}</span>
              {' — '}
              {renderText(item.text)}
            </>
          ) : (
            renderText(item.text)
          )}
        </li>
      ))}
    </ul>
  )
}

export function PolicyDocument({
  document,
  companions,
  locale = DEFAULT_LOCALE,
}: {
  document: PolicyDocumentData
  companions: { label: string; href: string }[]
  locale?: Locale
}) {
  const isEn = locale === 'en'
  const lastUpdatedLabel = isEn ? 'Last updated' : 'Última atualização'
  const onThisPageLabel = isEn ? 'On this page' : 'Nesta página'
  const clientCareLabel = isEn ? 'Client Care' : 'Apoio ao Cliente'
  const seeAlsoLabel = isEn ? 'See also' : 'Ver também'
  const statutoryLinksHeading = isEn
    ? 'Consumer rights & supervisory entities (Portugal / EU)'
    : 'Direitos do consumidor e entidades competentes (Portugal / UE)'

  const statutoryLinks = [
    {
      href: LEGAL_ENTITY.livroReclamacoesUrl,
      label: isEn ? 'Electronic Complaints Book' : 'Livro de Reclamações Eletrónico',
    },
    {
      href: LEGAL_ENTITY.cicapUrl,
      label: isEn ? 'RAL — CICAP Porto' : 'RAL — CICAP Porto (Lei 144/2015)',
    },
    {
      href: LEGAL_ENTITY.cnpdUrl,
      label: isEn ? 'CNPD (Data Protection)' : 'CNPD (Proteção de Dados)',
    },
  ]

  return (
    <article className="mx-auto w-full max-w-[1200px] px-4 pb-20 pt-8 sm:px-6 lg:px-10 lg:pt-14">
      <header className="flex flex-col gap-4 border-b border-border pb-10">
        <p className="eyebrow flex items-center gap-2 text-foreground">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ffb300]" />
          {document.eyebrow}
        </p>
        <h1 className="max-w-[16ch] text-balance text-4xl font-medium tracking-tight lg:text-5xl">
          {document.title}
        </h1>
        <p className="max-w-[58ch] text-pretty text-sm leading-relaxed text-foreground/70 lg:text-base">
          {document.summary}
        </p>
        <p className="text-xs uppercase tracking-[0.08em] text-foreground/60">
          {lastUpdatedLabel} <time dateTime={document.updatedIso}>{document.updated}</time>
        </p>
      </header>

      <div className="lg:grid lg:grid-cols-12 lg:gap-12">
        <aside className="lg:col-span-3">
          {/* Mobile: collapsible contents */}
          <details className="group border-b border-border lg:hidden">
            <summary className="eyebrow flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 text-foreground [&::-webkit-details-marker]:hidden">
              {onThisPageLabel}
              <Plus
                aria-hidden="true"
                className="size-4 shrink-0 transition-transform duration-200 ease-editorial group-open:rotate-45"
                strokeWidth={1.25}
              />
            </summary>
            <nav aria-label={onThisPageLabel} className="pb-3">
              <ContentsList sections={document.sections} />
            </nav>
          </details>

          {/* Desktop: sticky contents */}
          <nav
            aria-label={onThisPageLabel}
            className="hidden lg:sticky lg:top-24 lg:block lg:pt-10"
          >
            <p className="eyebrow flex items-center gap-2 text-foreground/60">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ffb300]" />
              {onThisPageLabel}
            </p>
            <div className="mt-3">
              <ContentsList sections={document.sections} />
            </div>
          </nav>
        </aside>

        <div className="min-w-0 lg:col-span-9 lg:max-w-[74ch]">
          {document.sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`${section.id}-heading`}
              className="scroll-mt-24 border-b border-border py-8 lg:py-10"
            >
              <h2
                id={`${section.id}-heading`}
                className="text-balance text-xl font-medium tracking-tight sm:text-2xl"
              >
                {section.heading}
              </h2>
              <div className="mt-4 flex flex-col gap-4">
                {section.blocks.map((block) => (
                  <PolicyBlockView
                    key={
                      block.type === 'paragraph'
                        ? `${section.id}-p-${block.text.slice(0, 48)}`
                        : `${section.id}-l-${block.items[0]?.text.slice(0, 48) ?? ''}`
                    }
                    block={block}
                  />
                ))}
              </div>
            </section>
          ))}

          <section
            aria-labelledby="policy-contact-heading"
            className="mt-10 flex flex-col gap-5 rounded-[24px] bg-[#000000] p-6 text-[#ffffff] lg:mt-12 lg:p-10"
          >
            <p className="eyebrow flex items-center gap-2 text-[#ffb300]">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ffb300]" />
              {clientCareLabel}
            </p>
            <h2
              id="policy-contact-heading"
              className="text-balance text-2xl font-medium tracking-tight lg:text-3xl"
            >
              {document.contactTitle}
            </h2>
            <p className="max-w-[52ch] text-pretty text-sm leading-relaxed text-[#ffffff]/80 lg:text-base">
              {document.contactNote}
            </p>
            <div className="flex flex-col items-start gap-1 text-sm">
              {CONTACT_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="inline-flex min-h-11 items-center text-[#ffffff] underline underline-offset-4 transition-colors duration-150 ease-editorial hover:text-[#ffb300]"
                >
                  {link.label}
                </a>
              ))}
              <p className="text-[#ffffff]/80">
                {LEGAL_ENTITY.name}
                {LEGAL_ENTITY.nif ? ` · NIF ${LEGAL_ENTITY.nif}` : ''}
              </p>
              <p className="text-[#ffffff]/70">{LEGAL_ENTITY.address}</p>
            </div>

            <div className="border-t border-[#ffffff]/15 pt-5">
              <p className="eyebrow text-[10px] text-[#ffb300]">{statutoryLinksHeading}</p>
              <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-xs">
                {statutoryLinks.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 text-[#ffffff]/90 underline underline-offset-4 transition-colors duration-150 ease-editorial hover:text-[#ffb300]"
                  >
                    {item.label}
                    <ExternalLink aria-hidden="true" className="size-3.5 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          </section>

          <div className="flex flex-col gap-1 py-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="eyebrow text-foreground/60">{seeAlsoLabel}</p>
            <div className="flex flex-col items-start sm:flex-row sm:items-center sm:gap-6">
              {companions.map((companion) => (
                <Link
                  key={companion.href}
                  href={withLocalePath(companion.href, locale)}
                  className="inline-flex min-h-11 items-center text-sm font-medium text-foreground underline underline-offset-4 transition-colors duration-150 ease-editorial hover:text-foreground/60"
                >
                  {companion.label}
                </Link>
              ))}
              <Link
                href={withLocalePath('/client-care', locale)}
                className="inline-flex min-h-11 items-center text-sm font-medium text-foreground underline underline-offset-4 transition-colors duration-150 ease-editorial hover:text-foreground/60"
              >
                {clientCareLabel}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}
