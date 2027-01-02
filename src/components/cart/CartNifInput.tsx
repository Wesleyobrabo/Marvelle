'use client'

import { ChevronDown } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { isValidPortugueseNif, normalizePortugueseNif } from '@/lib/nif'
import { cn } from '@/lib/utils'
import { useCart } from './CartProvider'

export function CartNifInput({ collapsible = false }: { collapsible?: boolean }) {
  const { cart, updateNif, isUpdatingNif } = useCart()
  const { locale, dict } = useLocale()
  const t = dict.cart
  const inputId = useId()
  const isEn = locale === 'en'

  const savedNif = cart?.nif ?? ''
  const [value, setValue] = useState(savedNif)
  const [localError, setLocalError] = useState<string | null>(null)
  const [isExpanded, setIsExpanded] = useState(!collapsible)

  useEffect(() => {
    setValue(savedNif)
    setLocalError(null)
  }, [savedNif])

  const normalized = normalizePortugueseNif(value)
  const isDirty = normalized !== savedNif

  const handleSave = async () => {
    if (!isDirty) return
    if (normalized.length > 0 && !isValidPortugueseNif(normalized)) {
      setLocalError(t.invalidNif)
      return
    }
    setLocalError(null)
    await updateNif(normalized)
  }

  const handleClear = async () => {
    setValue('')
    setLocalError(null)
    if (savedNif) {
      await updateNif('')
    }
  }

  const showFields = !collapsible || isExpanded || Boolean(localError) || isDirty

  if (collapsible && !showFields) {
    return (
      <button
        type="button"
        onClick={() => setIsExpanded(true)}
        aria-expanded={false}
        className="mv-soft-raised-sm mv-soft-press mv-no-select flex min-h-11 w-full items-center justify-between gap-2 rounded-full px-4 text-left text-[11px] font-medium uppercase tracking-[0.08em] text-foreground/80"
      >
        <span className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className={cn(
              'size-1.5 shrink-0 rounded-full',
              savedNif ? 'bg-emerald-600' : 'bg-[#ffb300]',
            )}
          />
          <span className="truncate">
            {savedNif
              ? t.nifSaved(savedNif)
              : isEn
                ? 'Add Tax ID (NIF)'
                : 'Adicionar NIF'}
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 text-foreground/60"
          strokeWidth={1.6}
        />
      </button>
    )
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="text-[11px] font-medium uppercase tracking-[0.08em] text-foreground/70"
        >
          {t.nifLabel}
        </label>
        <div className="flex items-center gap-2">
          {savedNif && !isDirty && (
            <button
              type="button"
              onClick={handleClear}
              disabled={isUpdatingNif}
              className="mv-no-select -my-2 inline-flex min-h-11 items-center px-2 text-[11px] text-foreground/60 underline underline-offset-4 transition-colors hover:text-foreground disabled:opacity-40"
            >
              {t.nifClear}
            </button>
          )}
          {collapsible && !isDirty && !localError && (
            <button
              type="button"
              onClick={() => setIsExpanded(false)}
              aria-expanded={true}
              aria-label={dict.common.close}
              className="mv-no-select -my-2 -mr-2 inline-flex size-11 items-center justify-center rounded-full text-foreground/60 transition-colors hover:text-foreground"
            >
              <ChevronDown
                aria-hidden="true"
                className="size-4 rotate-180"
                strokeWidth={1.6}
              />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <input
          id={inputId}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          maxLength={12}
          value={value}
          onChange={(event) => {
            setValue(event.target.value)
            if (localError) setLocalError(null)
          }}
          onBlur={() => {
            if (isDirty && (normalized.length === 0 || isValidPortugueseNif(normalized))) {
              void handleSave()
            }
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              void handleSave()
            }
          }}
          placeholder={t.nifPlaceholder}
          aria-invalid={localError ? 'true' : undefined}
          className="mv-soft-inset h-11 min-w-0 flex-1 rounded-full px-4 text-base tabular-nums text-foreground placeholder:text-foreground/45 focus:outline-none focus:ring-2 focus:ring-[#ffb300]/75 lg:text-xs"
        />
        {isDirty && (
          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={isUpdatingNif}
            className="mv-btn-3d-light inline-flex h-11 shrink-0 items-center justify-center rounded-full px-4 text-[11px] font-semibold uppercase tracking-[0.08em] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isUpdatingNif ? t.nifSaving : t.nifSave}
          </button>
        )}
      </div>

      {localError ? (
        <p role="alert" className="text-[11px] text-red-600">
          {localError}
        </p>
      ) : savedNif && !isDirty ? (
        <p className="text-[11px] text-emerald-700">{t.nifSaved(savedNif)}</p>
      ) : null}
    </div>
  )
}
