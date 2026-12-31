'use client'

import { useLocale } from '@/components/i18n/LocaleProvider'

export function RegionSwitcher({
  currency: _currency,
  region: _region,
}: {
  currency?: string
  region?: string
}) {
  const { locale, dict } = useLocale()
  const label = locale === 'en' ? 'EUR (€) · PT / EU' : 'EUR (€) · PT / UE'

  return (
    <span
      title={`${dict.common.currencyAndRegion}: ${label}`}
      className="mv-no-select inline-flex h-9 items-center gap-2 rounded-full border border-white/15 bg-[#000000] px-3.5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#ffffff]"
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ffb300]" />
      <span className="sr-only">{dict.common.currencyAndRegion}: </span>
      <span>{label}</span>
    </span>
  )
}
