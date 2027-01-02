'use client'

import { ArrowRight } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { cn } from '@/lib/utils'

type Status = 'idle' | 'submitting' | 'error' | 'server_error' | 'success' | 'already_subscribed'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function NewsletterForm() {
  const { locale, dict } = useLocale()
  const t = dict.newsletter
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('')
  const [status, setStatus] = useState<Status>('idle')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = email.trim()
    if (!EMAIL_PATTERN.test(trimmed)) {
      setStatus('error')
      return
    }

    setStatus('submitting')
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed, locale, website }),
      })

      if (!response.ok) {
        setStatus(response.status === 400 ? 'error' : 'server_error')
        return
      }

      let alreadySubscribed = false
      try {
        const data = (await response.json()) as { alreadySubscribed?: boolean }
        alreadySubscribed = data?.alreadySubscribed === true
      } catch {
        alreadySubscribed = false
      }

      setStatus(alreadySubscribed ? 'already_subscribed' : 'success')
      setEmail('')
      setWebsite('')
    } catch {
      setStatus('server_error')
    }
  }

  return (
    <form className="flex w-full flex-col gap-3" onSubmit={handleSubmit} noValidate>
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={website}
        onChange={(event) => setWebsite(event.target.value)}
        className="sr-only"
        aria-hidden="true"
      />
      <div className="flex items-center rounded-full border border-white/25 bg-[#000000] p-1.5 transition-shadow duration-150 ease-editorial focus-within:ring-2 focus-within:ring-[#ffb300]">
        <label htmlFor="newsletter-email" className="sr-only">
          {t.emailLabel}
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder={t.emailPlaceholder}
          value={email}
          disabled={status === 'submitting'}
          onChange={(event) => {
            setEmail(event.target.value)
            if (status !== 'idle') setStatus('idle')
          }}
          aria-invalid={status === 'error' || status === 'server_error'}
          aria-describedby="newsletter-status"
          className={cn(
            'h-11 min-w-0 flex-1 bg-transparent px-4 text-sm text-[#ffffff] outline-none placeholder:text-white/55 transition-colors duration-150 ease-editorial disabled:opacity-60',
            (status === 'error' || status === 'server_error') && 'placeholder:text-[#ffb300]',
          )}
        />
        <button
          type="submit"
          disabled={status === 'submitting'}
          aria-label={t.subscribeAria}
          className="mv-btn-3d-accent mv-no-select flex size-11 shrink-0 items-center justify-center rounded-full disabled:opacity-60"
        >
          <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.75} />
        </button>
      </div>
      <p
        id="newsletter-status"
        role="status"
        aria-live="polite"
        className={cn(
          'flex min-h-[18px] items-start gap-2 text-xs leading-relaxed',
          status === 'already_subscribed' || status === 'success'
            ? 'text-white/95'
            : 'text-white/75',
        )}
      >
        {(status === 'already_subscribed' || status === 'success') && (
          <span
            aria-hidden="true"
            className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#ffb300]"
          />
        )}
        <span>
          {status === 'error' && t.error}
          {status === 'server_error' &&
            (locale === 'en'
              ? 'Something went wrong. Please try again in a moment.'
              : 'Ocorreu um erro ao subscrever. Por favor, tente novamente.')}
          {status === 'submitting' && (locale === 'en' ? 'Subscribing…' : 'A subscrever…')}
          {status === 'success' && t.success}
          {status === 'already_subscribed' && t.alreadySubscribed}
          {status === 'idle' && t.idle}
        </span>
      </p>
    </form>
  )
}
