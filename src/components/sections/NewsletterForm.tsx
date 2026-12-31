'use client'

import { ArrowRight } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { cn } from '@/lib/utils'

type Status = 'idle' | 'submitting' | 'error' | 'server_error' | 'success'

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

      setStatus('success')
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
      <div className="flex items-center rounded-full border border-white/25 bg-[#000000] p-1.5">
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
            'h-10 min-w-0 flex-1 bg-transparent px-4 text-sm text-[#ffffff] outline-none placeholder:text-white/55 transition-colors duration-150 ease-editorial disabled:opacity-60 lg:h-11',
            (status === 'error' || status === 'server_error') && 'placeholder:text-[#ffb300]',
          )}
        />
        <button
          type="submit"
          disabled={status === 'submitting'}
          aria-label={t.subscribeAria}
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#ffc93c] via-[#ffb300] to-[#e09600] text-[#000000] shadow-[3px_3px_8px_rgba(0,0,0,0.7),inset_0_1.5px_1.5px_rgba(255,255,255,0.6),inset_0_-1.5px_2px_rgba(140,85,0,0.45)] transition-all duration-150 ease-editorial hover:brightness-105 active:scale-95 disabled:opacity-60 lg:size-11"
        >
          <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.75} />
        </button>
      </div>
      <p
        id="newsletter-status"
        role="status"
        aria-live="polite"
        className="min-h-[18px] text-xs leading-relaxed text-white/75"
      >
        {status === 'error' && t.error}
        {status === 'server_error' &&
          (locale === 'en'
            ? 'Something went wrong. Please try again in a moment.'
            : 'Ocorreu um erro ao subscrever. Por favor, tente novamente.')}
        {status === 'submitting' && (locale === 'en' ? 'Subscribing…' : 'A subscrever…')}
        {status === 'success' && t.success}
        {status === 'idle' && t.idle}
      </p>
    </form>
  )
}
