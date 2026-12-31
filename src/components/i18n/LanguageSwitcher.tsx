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
              'h-9 min-w-11 rounded-full px-3.5 text-[11px] font-semibold uppercase tracking-[0.08em]',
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
              'h-9 min-w-11 rounded-full px-3.5 text-[11px] font-semibold uppercase tracking-[0.08em]',
              locale === 'en' ? 'mv-btn-3d-dark' : 'mv-btn-3d-light',
            )}
          >
            EN
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      role="group"
      aria-label={dict.common.language}
      className={cn('inline-flex h-11 items-center gap-1.5', className)}
    >
      <button
        type="button"
        disabled={isPending}
        onClick={() => setLocale('pt-PT')}
        aria-pressed={locale === 'pt-PT'}
        className={cn(
          'eyebrow px-1 py-2 transition-colors duration-150 ease-editorial',
          locale === 'pt-PT'
            ? 'text-foreground underline underline-offset-4'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
        PT
      </button>
      <span aria-hidden="true" className="text-[11px] text-border">
        /
      </span>
      <button
        type="button"
        disabled={isPending}
        onClick={() => setLocale('en')}
        aria-pressed={locale === 'en'}
        className={cn(
          'eyebrow px-1 py-2 transition-colors duration-150 ease-editorial',
          locale === 'en'
            ? 'text-foreground underline underline-offset-4'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
        EN
      </button>
    </div>
  )
}
