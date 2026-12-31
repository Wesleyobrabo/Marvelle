'use client'

import Link from 'next/link'
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from '@/components/ui/accordion'
import type { FooterColumn } from '@/lib/sanity/types'

export function FooterMobileAccordion({ columns }: { columns: FooterColumn[] }) {
  return (
    <Accordion multiple className="lg:hidden">
      {columns.map((column) => (
        <AccordionItem key={column.title} value={column.title}>
          <AccordionTrigger className="min-h-[56px] py-3">
            <span className="eyebrow text-foreground">{column.title}</span>
          </AccordionTrigger>
          <AccordionPanel className="pb-3">
            <ul className="flex flex-col">
              {column.links.map((link) => (
                <li key={`${column.title}-${link.href}-${link.label}`}>
                  <Link
                    href={link.href}
                    className="inline-flex h-11 items-center text-sm text-foreground transition-colors duration-150 ease-editorial hover:text-muted-foreground"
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
