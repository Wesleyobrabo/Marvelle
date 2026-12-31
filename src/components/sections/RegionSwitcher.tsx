'use client'

import { ChevronDown } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useLocale } from '@/components/i18n/LocaleProvider'

export function RegionSwitcher({
  currency,
  region,
}: {
  currency: string
  region: string
}) {
  const { dict } = useLocale()
  const options = useMemo(() => {
    const primary = `${currency} / ${region}`
    return Array.from(new Set([primary, `${currency} / EU`]))
  }, [currency, region])

  const [value, setValue] = useState(options[0])

  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">{dict.common.currencyAndRegion}</span>
      <select
        value={value}
        onChange={(event) => setValue(event.target.value)}
        className="h-9 appearance-none rounded-full border border-black/[0.08] bg-[#ffffff] pl-3.5 pr-8 text-[11px] font-medium uppercase tracking-[0.08em] text-foreground outline-none transition-colors hover:bg-[#ffffff]"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 size-3.5 text-foreground"
        strokeWidth={1.25}
      />
    </label>
  )
}
