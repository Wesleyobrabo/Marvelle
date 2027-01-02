'use client'

import { useUser } from '@clerk/nextjs'
import { Check, Star } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { buttonClasses } from '@/components/ui/button'
import { notifyDock } from '@/lib/dock-notify'
import type { ProductReviewsSummary } from '@/lib/judgeme/client'
import { cn } from '@/lib/utils'

function Stars({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const iconClass = size === 'md' ? 'size-4' : 'size-3.5'
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            iconClass,
            star <= Math.round(rating)
              ? 'fill-[#ffb300] text-[#ffb300]'
              : 'fill-transparent text-black/20',
          )}
          strokeWidth={1.6}
        />
      ))}
    </span>
  )
}

export function ProductReviews({
  productId,
  productHandle,
  productTitle,
  initialSummary,
}: {
  productId: string
  productHandle: string
  productTitle: string
  initialSummary: ProductReviewsSummary
}) {
  const { user } = useUser()
  const { locale } = useLocale()
  const isEn = locale === 'en'

  const [summary, setSummary] = useState<ProductReviewsSummary>(initialSummary)
  const [formOpen, setFormOpen] = useState(false)
  const [rating, setRating] = useState(5)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [website, setWebsite] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const hasPrefilledRef = useRef(false)

  useEffect(() => {
    if (!user || hasPrefilledRef.current) return
    hasPrefilledRef.current = true
    const fullName = user.fullName || user.firstName || ''
    const primaryEmail = user.primaryEmailAddress?.emailAddress || ''
    if (fullName) setName(fullName)
    if (primaryEmail) setEmail(primaryEmail)
  }, [user])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    setSubmitting(true)
    setStatus('idle')
    setErrorMsg('')

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          handle: productHandle,
          name,
          email,
          rating,
          title,
          body,
          website,
        }),
      })

      if (!res.ok) {
        setStatus('error')
        setErrorMsg(
          isEn
            ? 'Please check your details and try again.'
            : 'Verifique os campos preenchidos e tente novamente.',
        )
        return
      }

      setStatus('success')
      setTitle('')
      setBody('')
      setFormOpen(false)
      notifyDock({
        kind: 'check',
        message: isEn ? 'Review submitted' : 'Avaliação enviada',
      })

      // Refresh live reviews from Judge.me
      const refreshed = await fetch(
        `/api/reviews?productId=${encodeURIComponent(productId)}&handle=${encodeURIComponent(productHandle)}`,
      )
      if (refreshed.ok) {
        setSummary((await refreshed.json()) as ProductReviewsSummary)
      }
    } catch {
      setStatus('error')
      setErrorMsg(
        isEn
          ? 'Could not send your review right now.'
          : 'Não foi possível enviar a avaliação neste momento.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="mx-auto mt-16 w-full max-w-[1600px] border-t border-black/[0.08] px-4 pt-12 sm:px-6 lg:mt-24 lg:px-10 lg:pt-16"
    >
      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left: 3D Summary Card */}
        <div className="mv-soft-card flex flex-col gap-5 p-6 lg:sticky lg:top-24 lg:col-span-4">
          <div>
            <p className="eyebrow flex items-center gap-2 text-muted-foreground">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ffb300]" />
              {isEn ? 'Verified Reviews' : 'Avaliações Verificadas'}
            </p>
            <h2
              id="reviews-heading"
              className="mt-1.5 text-2xl font-medium tracking-tight text-foreground"
            >
              {isEn ? 'Client impressions' : 'Opiniões de clientes'}
            </h2>
          </div>

          <div className="flex items-end gap-4">
            <span className="text-4xl font-semibold tabular-nums tracking-tight text-foreground">
              {summary.totalCount > 0 ? summary.averageRating.toFixed(1) : '—'}
            </span>
            <div className="flex flex-col gap-1 pb-1">
              <Stars rating={summary.averageRating} size="md" />
              <span className="text-xs text-muted-foreground">
                {summary.totalCount === 0
                  ? isEn
                    ? 'No reviews yet'
                    : 'Ainda sem avaliações'
                  : summary.totalCount === 1
                    ? isEn
                      ? 'Based on 1 review'
                      : 'Baseado em 1 avaliação'
                    : isEn
                      ? `Based on ${summary.totalCount} reviews`
                      : `Baseado em ${summary.totalCount} avaliações`}
              </span>
            </div>
          </div>

          {/* 5-to-1 distribution bars */}
          <div className="flex flex-col gap-2">
            {([5, 4, 3, 2, 1] as const).map((star) => {
              const count = summary.distribution[star]
              const pct = summary.totalCount > 0 ? Math.round((count / summary.totalCount) * 100) : 0
              return (
                <div key={star} className="flex items-center gap-2.5 text-xs">
                  <span className="w-6 shrink-0 font-medium tabular-nums text-foreground/75">
                    {star}★
                  </span>
                  <div className="mv-soft-inset h-2 flex-1 overflow-hidden rounded-full">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#ffb300] to-[#ffd25a] transition-[width] duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-6 shrink-0 text-right text-[11px] tabular-nums text-muted-foreground">
                    {count}
                  </span>
                </div>
              )
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              setFormOpen((open) => !open)
              setStatus('idle')
            }}
            className={buttonClasses({
              variant: formOpen ? 'outline' : 'primary',
              className: 'w-full',
            })}
          >
            {formOpen
              ? isEn
                ? 'Close form'
                : 'Fechar formulário'
              : isEn
                ? 'Write a review'
                : 'Escrever avaliação'}
          </button>

          {status === 'success' && (
            <p
              role="status"
              className="flex items-center gap-2 rounded-[16px] bg-[#000000] px-4 py-3 text-xs text-[#ffffff]"
            >
              <Check aria-hidden="true" className="size-4 shrink-0 text-[#ffb300]" />
              {isEn
                ? 'Thank you. Your review has been received and will appear shortly.'
                : 'Obrigado. A sua avaliação foi recebida e ficará visível em breve.'}
            </p>
          )}
        </div>

        {/* Right: Review Form + Review Cards */}
        <div className="flex flex-col gap-5 lg:col-span-8">
          {formOpen && (
            <form
              onSubmit={handleSubmit}
              className="mv-soft-card flex flex-col gap-4 p-6"
              noValidate
            >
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

              <div>
                <p className="eyebrow text-muted-foreground">
                  {isEn ? `Reviewing ${productTitle}` : `Avaliar ${productTitle}`}
                </p>
                <div className="mt-2.5 flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`${star} ${isEn ? 'stars' : 'estrelas'}`}
                      className="mv-btn-3d-light flex size-11 items-center justify-center rounded-full"
                    >
                      <Star
                        aria-hidden="true"
                        className={cn(
                          'size-4',
                          star <= rating
                            ? 'fill-[#ffb300] text-[#ffb300]'
                            : 'text-foreground/35',
                        )}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder={isEn ? 'Your name' : 'O seu nome'}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="h-11 rounded-[16px] border border-black/15 bg-[#ffffff] px-4 text-sm text-foreground focus:border-[#000000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb300]"
                />
                <input
                  type="email"
                  required
                  placeholder={isEn ? 'Your email (not published)' : 'O seu e-mail (não publicado)'}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="h-11 rounded-[16px] border border-black/15 bg-[#ffffff] px-4 text-sm text-foreground focus:border-[#000000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb300]"
                />
              </div>

              <input
                type="text"
                placeholder={isEn ? 'Headline (optional)' : 'Título curto (opcional)'}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="h-11 rounded-[16px] border border-black/15 bg-[#ffffff] px-4 text-sm text-foreground focus:border-[#000000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb300]"
              />

              <textarea
                required
                rows={4}
                placeholder={
                  isEn
                    ? 'Share your experience with texture, scent and results...'
                    : 'Partilhe a sua experiência com a textura, aroma e resultados...'
                }
                value={body}
                onChange={(event) => setBody(event.target.value)}
                className="rounded-[18px] border border-black/15 bg-[#ffffff] p-4 text-sm text-foreground focus:border-[#000000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb300]"
              />

              {status === 'error' && errorMsg && (
                <p role="alert" className="text-xs font-medium text-foreground">
                  {errorMsg}
                </p>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className={buttonClasses({ className: 'px-8' })}
                >
                  {submitting
                    ? isEn
                      ? 'Submitting…'
                      : 'A enviar…'
                    : isEn
                      ? 'Submit review'
                      : 'Enviar avaliação'}
                </button>
              </div>
            </form>
          )}

          {summary.reviews.length === 0 ? (
            <div className="mv-soft-card flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
              <Stars rating={5} size="md" />
              <p className="eyebrow text-foreground">
                {isEn ? 'Be the first to review' : 'Seja o primeiro a avaliar'}
              </p>
              <p className="max-w-[40ch] text-pretty text-sm text-muted-foreground">
                {isEn
                  ? `Already tried ${productTitle}? Share your ritual impression with the Marvelle community.`
                  : `Já experimentou ${productTitle}? Partilhe a sua impressão com a comunidade Marvelle.`}
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-4">
              {summary.reviews.map((review) => (
                <li
                  key={review.id}
                  className="mv-soft-raised-sm rounded-[22px] border border-black/[0.06] bg-[#ffffff] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <Stars rating={review.rating} />
                      <span className="text-xs font-semibold text-foreground">
                        {review.reviewerName}
                      </span>
                      {review.verifiedBuyer && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#000000] px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#ffffff]">
                          <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full bg-[#ffb300]"
                          />
                          {isEn ? 'Verified' : 'Compra verificada'}
                        </span>
                      )}
                    </div>
                    <time
                      dateTime={review.createdAt}
                      className="text-[11px] text-muted-foreground"
                    >
                      {new Intl.DateTimeFormat(isEn ? 'en-GB' : 'pt-PT', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      }).format(new Date(review.createdAt))}
                    </time>
                  </div>

                  {review.title && (
                    <h3 className="mt-2.5 text-sm font-semibold text-foreground">
                      {review.title}
                    </h3>
                  )}
                  <p className="mt-1.5 text-pretty text-sm leading-relaxed text-muted-foreground">
                    {review.body}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
