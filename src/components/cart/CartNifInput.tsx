'use client'

import { useEffect, useId, useState } from 'react'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { isValidPortugueseNif, normalizePortugueseNif } from '@/lib/nif'
import { useCart } from './CartProvider'

export function CartNifInput() {
  const { cart, updateNif, isUpdatingNif } = useCart()
  const { dict } = useLocale()
  const t = dict.cart
  const inputId = useId()

  const savedNif = cart?.nif ?? ''
  const [value, setValue] = useState(savedNif)
  const [localError, setLocalError] = useState<string | null>(null)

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

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="text-[11px] font-medium uppercase tracking-[0.08em] text-foreground/70"
        >
          {t.nifLabel}
        </label>
        {savedNif && !isDirty && (
          <button
            type="button"
            onClick={handleClear}
            disabled={isUpdatingNif}
            className="text-[11px] text-foreground/60 underline underline-offset-4 transition-colors hover:text-foreground disabled:opacity-40"
          >
            {t.nifClear}
          </button>
        )}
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
          className="mv-soft-inset h-10 min-w-0 flex-1 rounded-full px-3.5 text-xs tabular-nums text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-1 focus:ring-foreground/30"
        />
        {isDirty && (
          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={isUpdatingNif}
            className="mv-btn-3d-light inline-flex h-10 shrink-0 items-center justify-center rounded-full px-4 text-[11px] font-semibold uppercase tracking-[0.08em] disabled:cursor-not-allowed disabled:opacity-40"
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
