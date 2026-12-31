'use client'

import { useState, type FormEvent } from 'react'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { buttonClasses } from '@/components/ui/button'

type Status = 'idle' | 'submitting' | 'error' | 'success'

const inputClass =
  'mv-soft-inset h-12 w-full rounded-[18px] border border-black/15 bg-[#ffffff] px-4 text-sm text-foreground transition-colors duration-150 ease-editorial focus:border-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb300] disabled:opacity-60'

export function ContactForm() {
  const { locale } = useLocale()
  const isEn = locale === 'en'

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [orderNumber, setOrderNumber] = useState('')
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [errorText, setErrorText] = useState('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStatus('submitting')
    setErrorText('')

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          orderNumber: orderNumber.trim(),
          message: message.trim(),
          locale,
          website,
        }),
      })

      const data = (await response.json()) as { ok?: boolean; error?: string }

      if (!response.ok || !data.ok) {
        setStatus('error')
        if (data.error === 'invalid_name') {
          setErrorText(isEn ? 'Please enter your name.' : 'Por favor, indique o seu nome.')
        } else if (data.error === 'invalid_email') {
          setErrorText(
            isEn ? 'Please enter a valid email address.' : 'Por favor, introduza um e-mail válido.',
          )
        } else if (data.error === 'invalid_message') {
          setErrorText(
            isEn
              ? 'Please write at least 10 characters in your message.'
              : 'Por favor, escreva pelo menos 10 caracteres na sua mensagem.',
          )
        } else {
          setErrorText(
            isEn
              ? 'Unable to send your message right now. Please email care@marvelle.com.'
              : 'Não foi possível enviar a mensagem agora. Por favor, escreva para care@marvelle.com.',
          )
        }
        return
      }

      setStatus('success')
      setName('')
      setEmail('')
      setOrderNumber('')
      setMessage('')
      setWebsite('')
    } catch {
      setStatus('error')
      setErrorText(
        isEn
          ? 'Unable to send your message right now. Please email care@marvelle.com.'
          : 'Não foi possível enviar a mensagem agora. Por favor, escreva para care@marvelle.com.',
      )
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-4 flex max-w-[600px] flex-col gap-4">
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

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="contact-name" className="eyebrow mv-no-select text-muted-foreground">
            {isEn ? 'Name' : 'Nome'}
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            value={name}
            disabled={status === 'submitting'}
            aria-invalid={status === 'error'}
            aria-describedby={status === 'error' ? 'contact-form-status' : undefined}
            onChange={(event) => setName(event.target.value)}
            className={inputClass}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="contact-email" className="eyebrow mv-no-select text-muted-foreground">
            {isEn ? 'Email' : 'E-mail'}
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            disabled={status === 'submitting'}
            aria-invalid={status === 'error'}
            aria-describedby={status === 'error' ? 'contact-form-status' : undefined}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="contact-order" className="eyebrow mv-no-select text-muted-foreground">
          {isEn ? 'Order number (optional)' : 'Número de encomenda (opcional)'}
        </label>
        <input
          id="contact-order"
          name="orderNumber"
          type="text"
          value={orderNumber}
          disabled={status === 'submitting'}
          onChange={(event) => setOrderNumber(event.target.value)}
          placeholder={isEn ? 'e.g. #1042' : 'ex.: #1042'}
          className={inputClass}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="contact-message" className="eyebrow mv-no-select text-muted-foreground">
          {isEn ? 'Message' : 'Mensagem'}
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={4}
          required
          value={message}
          disabled={status === 'submitting'}
          aria-invalid={status === 'error'}
          aria-describedby={status === 'error' ? 'contact-form-status' : undefined}
          onChange={(event) => setMessage(event.target.value)}
          className="mv-soft-inset w-full rounded-[18px] border border-black/15 bg-[#ffffff] p-4 text-sm text-foreground transition-colors duration-150 ease-editorial focus:border-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb300] disabled:opacity-60"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={status === 'submitting'}
          className={buttonClasses({ className: 'mv-no-select w-full sm:w-auto sm:min-w-[200px]' })}
        >
          {status === 'submitting'
            ? isEn
              ? 'Sending…'
              : 'A enviar…'
            : isEn
              ? 'Send message'
              : 'Enviar mensagem'}
        </button>

        <p
          id="contact-form-status"
          role="status"
          aria-live="polite"
          className="text-xs leading-relaxed text-muted-foreground"
        >
          {status === 'error' && errorText}
          {status === 'success' &&
            (isEn
              ? 'Thank you — our Porto studio received your message and will reply within one business day.'
              : 'Obrigado — o nosso estúdio no Porto recebeu a sua mensagem e responderá no prazo de um dia útil.')}
        </p>
      </div>
    </form>
  )
}
