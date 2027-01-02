import { ArrowUpRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { DEFAULT_LOCALE, type Locale, withLocalePath } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import type { EditorialSplitSectionData } from '@/lib/sanity/types'

export function EditorialSplitSection({
  section,
  locale = DEFAULT_LOCALE,
}: {
  section: EditorialSplitSectionData
  locale?: Locale
}) {
  const dict = getDictionary(locale)

  return (
    <section
      aria-label={dict.nav.editorialCampaignsAria}
      className="w-full bg-[#ffffff] px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-14"
    >
      <div className="mx-auto grid w-full max-w-[1600px] gap-5 md:grid-cols-2 lg:gap-8">
      {section.blocks.slice(0, 2).map((block) => {
        const content = (
          <div className="relative aspect-[5/6] w-full overflow-hidden rounded-[20px] bg-surface sm:aspect-[4/5]">
            <Image
              src={block.imageUrl}
              alt={block.alt}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover transition-transform duration-300 ease-editorial group-hover:scale-[1.02]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-3 p-5 text-background sm:p-7 lg:p-10">
              <h3 className="text-balance text-2xl font-medium leading-[1.08] tracking-tight lg:text-4xl">
                {block.title}
              </h3>
              {block.subtitle && (
                <p className="max-w-[38ch] text-pretty text-sm leading-relaxed text-background/90">
                  {block.subtitle}
                </p>
              )}
              {block.cta && (
                <span className="inline-flex h-11 items-center gap-2 rounded-full border border-white/25 bg-background/20 px-5 text-[11px] font-medium uppercase tracking-[0.09em] text-background backdrop-blur-md transition-colors duration-150 group-hover:border-[#ffb300] group-hover:bg-[#ffb300] group-hover:text-foreground">
                  {block.cta.label}
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-3.5 transition-transform duration-200 ease-editorial group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    strokeWidth={1.6}
                  />
                </span>
              )}
            </div>
          </div>
        )

        if (block.cta) {
          return (
            <Link
              key={block.title}
              href={withLocalePath(block.cta.href, locale)}
              className="mv-soft-card mv-soft-card-interactive group block p-3 sm:p-3.5"
            >
              {content}
            </Link>
          )
        }

        return (
          <div
            key={block.title}
            className="mv-soft-card mv-soft-card-interactive group block p-3 sm:p-3.5"
          >
            {content}
          </div>
        )
      })}
      </div>
    </section>
  )
}
