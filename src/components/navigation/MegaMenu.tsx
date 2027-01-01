'use client'

import { ArrowUpRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { withLocalePath } from '@/lib/i18n/config'
import type { NavItem } from '@/lib/sanity/types'

type MegaMenuProps = {
  item: NavItem
  onNavigate: () => void
  onMouseEnter?: () => void
}

/** Full-width desktop mega menu: link columns + two 4:5 editorial banners. */
export function MegaMenu({ item, onNavigate, onMouseEnter }: MegaMenuProps) {
  const { locale } = useLocale()

  return (
    <div
      id="mega-menu"
      onMouseEnter={onMouseEnter}
      className="absolute inset-x-0 top-full animate-in border-b border-black/[0.06] bg-[#ffffff] shadow-[0_24px_56px_rgba(0,0,0,0.16),inset_0_1px_0_rgba(255,255,255,0.8)] fade-in duration-200"
    >
      <div className="mx-auto grid w-full max-w-[1600px] grid-cols-12 gap-8 px-6 py-8 xl:px-10">
        <div className="col-span-7 grid grid-cols-2 content-start gap-6">
          {item.columns.map((column) => (
            <div key={column.title} className="mv-soft-raised flex flex-col gap-3 rounded-[24px] p-5">
              <p className="eyebrow flex items-center gap-2 px-3 text-foreground/65">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-foreground" />
                {column.title}
              </p>
              <ul className="flex flex-col gap-0.5">
                {column.links.map((link) => (
                  <li key={`${column.title}-${link.href}`}>
                    <Link
                      href={withLocalePath(link.href, locale)}
                      onClick={onNavigate}
                      className="inline-flex h-10 w-full items-center rounded-full px-3 text-[13px] text-foreground transition-colors duration-150 hover:bg-black/[0.05]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="col-span-5 grid grid-cols-2 gap-5">
          {item.banners.slice(0, 2).map((banner) => (
            <Link
              key={banner.title}
              href={withLocalePath(banner.href, locale)}
              onClick={onNavigate}
              className="mv-soft-raised mv-soft-press group flex flex-col gap-3 rounded-[26px] p-2.5"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-[18px] bg-surface">
                <Image
                  src={banner.imageUrl}
                  alt={banner.alt}
                  fill
                  sizes="320px"
                  className="object-cover transition-transform duration-200 ease-editorial group-hover:scale-[1.02]"
                />
              </div>
              <div className="flex items-start justify-between gap-2 px-1.5 pb-1">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <p className="eyebrow truncate text-foreground">{banner.title}</p>
                  {banner.subtitle && (
                    <p className="line-clamp-2 text-[12px] leading-snug text-foreground/65">
                      {banner.subtitle}
                    </p>
                  )}
                </div>
                <span
                  aria-hidden="true"
                  className="mv-soft-inset flex size-8 shrink-0 items-center justify-center rounded-full text-foreground/75"
                >
                  <ArrowUpRight
                    className="size-3.5 transition-transform duration-200 ease-editorial group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    strokeWidth={1.6}
                  />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
