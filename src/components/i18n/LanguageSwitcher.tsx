'use client'

import { useLocale } from './LocaleProvider'
import { cn } from '@/lib/utils'

export function LanguageSwitcher({
  variant = 'header',
  className,
}: {
  variant?: 'header' | 'mobile' | 'footer'
  className?: string
}) {
  const { locale, setLocale, isPending, dict } = useLocale()

  if (variant === 'mobile') {
    return (
      <div
        role="group"
        aria-label={dict.common.language}
        className={cn('flex items-center justify-between py-2', className)}
      >
        <span className="eyebrow text-muted-foreground">{dict.common.language}</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isPending}
            onClick={() => setLocale('pt-PT')}
            aria-pressed={locale === 'pt-PT'}
            className={cn(
              'mv-no-select h-9 min-w-11 rounded-full px-3.5 text-[11px] font-semibold uppercase tracking-[0.08em]',
              locale === 'pt-PT' ? 'mv-btn-3d-dark' : 'mv-btn-3d-light',
            )}
          >
            PT
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={() => setLocale('en')}
            aria-pressed={locale === 'en'}
            className={cn(
              'mv-no-select h-9 min-w-11 rounded-full px-3.5 text-[11px] font-semibold uppercase tracking-[0.08em]',
              locale === 'en' ? 'mv-btn-3d-dark' : 'mv-btn-3d-light',
            )}
          >
            EN
          </button>
        </div>
      </div>
    )
  }

  if (variant === 'footer') {
    return (
      <div
        role="group"
        aria-label={dict.common.language}
        className={cn('inline-flex items-center gap-1.5', className)}
      >
        <button
          type="button"
          disabled={isPending}
          onClick={() => setLocale('pt-PT')}
          aria-pressed={locale === 'pt-PT'}
          className={cn(
            'mv-btn-3d-inverse mv-no-select inline-flex h-8 min-w-9 items-center justify-center rounded-full px-2.5 text-[10px] font-semibold uppercase tracking-[0.08em]',
            locale === 'pt-PT' ? 'border-[#ffb300] text-[#ffb300]' : 'text-white/70',
          )}
        >
          PT
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={() => setLocale('en')}
          aria-pressed={locale === 'en'}
          className={cn(
            'mv-btn-3d-inverse mv-no-select inline-flex h-8 min-w-9 items-center justify-center rounded-full px-2.5 text-[10px] font-semibold uppercase tracking-[0.08em]',
            locale === 'en' ? 'border-[#ffb300] text-[#ffb300]' : 'text-white/70',
          )}
        >
          EN
        </button>
      </div>
    )
  }

  return (
    <div
      role="group"
      aria-label={dict.common.language}
      className={cn('inline-flex items-center gap-1.5', className)}
    >
      <button
        type="button"
        disabled={isPending}
        onClick={() => setLocale('pt-PT')}
        aria-pressed={locale === 'pt-PT'}
        className={cn(
          'mv-no-select inline-flex h-8 min-w-9 items-center justify-center rounded-full px-2.5 text-[10px] font-semibold uppercase tracking-[0.08em]',
          locale === 'pt-PT' ? 'mv-btn-3d-dark' : 'mv-btn-3d-light',
        )}
      >
        PT
      </button>
      <button
        type="button"
        disabled={isPending}
        onClick={() => setLocale('en')}
        aria-pressed={locale === 'en'}
        className={cn(
          'mv-no-select inline-flex h-8 min-w-9 items-center justify-center rounded-full px-2.5 text-[10px] font-semibold uppercase tracking-[0.08em]',
          locale === 'en' ? 'mv-btn-3d-dark' : 'mv-btn-3d-light',
        )}
      >
        EN
      </button>
    </div>
  )
}
