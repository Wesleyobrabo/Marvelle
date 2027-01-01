'use client'

import Link from 'next/link'
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { DEFAULT_LOCALE, type Locale, withLocalePath } from '@/lib/i18n/config'
import type { FooterColumn } from '@/lib/sanity/types'

export function FooterMobileAccordion({
  columns,
  locale = DEFAULT_LOCALE,
}: {
  columns: FooterColumn[]
  locale?: Locale
}) {
  return (
    <Accordion multiple className="mv-no-select flex flex-col gap-3 lg:hidden">
      {columns.map((column) => (
        <AccordionItem
          key={column.title}
          value={column.title}
          className="overflow-hidden rounded-[20px] border border-white/12 bg-gradient-to-b from-[#161616] to-[#0a0a0a] px-4 shadow-[0_6px_16px_rgba(0,0,0,0.75),inset_0_1px_1px_rgba(255,255,255,0.12)]"
        >
          <AccordionTrigger className="min-h-[54px] py-3 text-[#ffffff] [&>svg]:text-[#ffb300]">
            <span className="eyebrow flex items-center gap-2.5 text-[#ffffff]">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ffb300]" />
              {column.title}
            </span>
          </AccordionTrigger>
          <AccordionPanel className="border-t border-white/10 pb-3 pt-1">
            <ul className="flex flex-col">
              {column.links.map((link) => (
                <li key={`${column.title}-${link.href}-${link.label}`}>
                  <Link
                    href={withLocalePath(link.href, locale)}
                    className="inline-flex h-11 w-full items-center text-sm text-white/80 transition-colors duration-150 ease-editorial hover:text-[#ffb300] active:text-[#ffb300]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
