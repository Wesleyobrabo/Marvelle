'use client'

import { ArrowRight } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type TouchEvent } from 'react'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { buttonClasses } from '@/components/ui/button'
import { SoftCard } from '@/components/ui/soft-card'
import { withLocalePath } from '@/lib/i18n/config'
import type { HeroSectionData } from '@/lib/sanity/types'
import { cn } from '@/lib/utils'

const SLIDE_INTERVAL_MS = 5200

type HeroSlide = {
  id: string
  eyebrow: string | null
  title: string
  subtitle: string | null
  cta: { label: string; href: string } | null
  textColor: 'black' | 'white'
  imageUrl: string
  alt: string
}

const slideVariants = {
  enter: (direction: number) => ({
    x: direction >= 0 ? '100%' : '-100%',
    opacity: 0.85,
  }),
  center: {
    x: '0%',
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? '-100%' : '100%',
    opacity: 0.85,
  }),
}

export function HeroSection({ section }: { section: HeroSectionData }) {
  const { locale } = useLocale()
  const isEn = locale === 'en'

  const slides: HeroSlide[] = useMemo(
    () => [
      {
        id: section._key || 'hero-hydration',
        eyebrow: section.eyebrow,
        title: section.title,
        subtitle: section.subtitle,
        cta: section.cta,
        textColor: section.textColor,
        imageUrl: section.media.imageUrl,
        alt: section.media.alt,
      },
      {
        id: 'hero-nuit',
        eyebrow: isEn ? 'Night Ritual — Barrier Repair' : 'Ritual Nuit — Reparação Noturna',
        title: isEn
          ? 'Overnight repair, quiet radiance.'
          : 'Reparação noturna, luminosidade serena.',
        subtitle: isEn
          ? 'A rich ceramide cream that restores skin comfort while you sleep, leaving a rested morning glow.'
          : 'Um creme rico em ceramidas que restaura o conforto da pele enquanto dorme, para um despertar luminoso.',
        cta: {
          label: isEn ? 'Explore Nuit' : 'Explorar Nuit',
          href: '/product/nuit-repair-cream',
        },
        textColor: 'white',
        imageUrl: '/images/editorial/night.png',
        alt: isEn
          ? 'Matte black night cream jar on dark stone in a shaft of light'
          : 'Boião de creme de noite preto mate sobre pedra escura num feixe de luz',
      },
      {
        id: 'hero-lips',
        eyebrow: isEn ? 'The Lip Edit — Four Shades' : 'A Edição Lábios — Quatro Tons',
        title: isEn
          ? 'Velvet colour, one confident stroke.'
          : 'Cor aveludada num único traço.',
        subtitle: isEn
          ? 'Sculptural matte pigment infused with botanical oils for weightless comfort from morning to night.'
          : 'Pigmento mate escultural infundido com óleos botânicos para conforto ultraleve de manhã à noite.',
        cta: {
          label: isEn ? 'Explore lips' : 'Explorar lábios',
          href: '/collection/lips',
        },
        textColor: 'white',
        imageUrl: '/images/editorial/lips.png',
        alt: isEn
          ? 'Deep red lipstick beside a sculptural matte texture'
          : 'Batom vermelho profundo junto a uma textura mate escultural',
      },
    ],
    [section, isEn],
  )

  const [[activeIndex, direction], setSlide] = useState<[number, number]>([0, 1])
  const [paused, setPaused] = useState(false)
  const [focusPaused, setFocusPaused] = useState(false)
  const touchStartX = useRef<number | null>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  const goToSlide = (nextIndex: number, nextDirection?: number) => {
    setSlide(([current]) => {
      const normalized = ((nextIndex % slides.length) + slides.length) % slides.length
      const dir = nextDirection ?? (normalized >= current ? 1 : -1)
      return [normalized, dir]
    })
  }

  useEffect(() => {
    if (paused || focusPaused || slides.length <= 1) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timer = window.setInterval(() => {
      setSlide(([current]) => [(current + 1) % slides.length, 1])
    }, SLIDE_INTERVAL_MS)

    return () => window.clearInterval(timer)
  }, [paused, focusPaused, slides.length])

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null
    setPaused(true)
  }

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const startX = touchStartX.current
    const endX = event.changedTouches[0]?.clientX ?? null
    touchStartX.current = null
    setPaused(false)

    if (startX === null || endX === null) return
    const deltaX = endX - startX
    if (Math.abs(deltaX) < 40) return

    if (deltaX < 0) {
      setSlide(([current]) => [(current + 1) % slides.length, 1])
    } else {
      setSlide(([current]) => [(current - 1 + slides.length) % slides.length, -1])
    }
  }

  const handleTablistKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      const next = (activeIndex + 1) % slides.length
      goToSlide(next, 1)
      tabRefs.current[next]?.focus()
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      const prev = (activeIndex - 1 + slides.length) % slides.length
      goToSlide(prev, -1)
      tabRefs.current[prev]?.focus()
    } else if (event.key === 'Home') {
      event.preventDefault()
      goToSlide(0, -1)
      tabRefs.current[0]?.focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      const last = slides.length - 1
      goToSlide(last, 1)
      tabRefs.current[last]?.focus()
    }
  }

  const activeSlide = slides[activeIndex] ?? slides[0]
  const headingId = `hero-${section._key}`
  const slidePanelId = `hero-slide-${section._key}`

  return (
    <section
      aria-labelledby={headingId}
      aria-roledescription="carousel"
      className="mx-auto w-full max-w-[1600px] px-3 pb-4 pt-3 sm:px-6 sm:pt-5 lg:px-10 lg:pb-6 lg:pt-6"
    >
      <SoftCard
        className="p-2.5 sm:p-3.5"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setFocusPaused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setFocusPaused(false)
          }
        }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          id={slidePanelId}
          role="tabpanel"
          className="relative h-[calc(100svh-205px)] max-h-[680px] min-h-[410px] w-full overflow-hidden rounded-[20px] bg-surface sm:h-[calc(100svh-185px)] sm:min-h-[470px] sm:rounded-[22px] lg:h-[calc(100svh-160px)] lg:max-h-[760px]"
        >
          <AnimatePresence initial={false} mode="sync" custom={direction}>
            <motion.div
              key={activeSlide.id}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.72, ease: [0.32, 0.72, 0, 1] }}
              className="absolute inset-0 size-full"
            >
              <Image
                src={activeSlide.imageUrl}
                alt={activeSlide.alt}
                fill
                priority={activeIndex === 0}
                sizes="(min-width: 1024px) 95vw, 100vw"
                className="object-cover"
              />

              {activeSlide.textColor === 'white' ? (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/5"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-white/80 via-white/30 to-transparent"
                />
              )}

              <div className="relative flex h-full w-full flex-col justify-end px-5 pb-14 sm:px-8 sm:pb-16 lg:px-12 lg:pb-14">
                <div
                  className={cn(
                    'flex max-w-[640px] flex-col items-start gap-3 lg:gap-5',
                    activeSlide.textColor === 'white' ? 'text-[#ffffff]' : 'text-[#000000]',
                  )}
                >
                  {activeSlide.eyebrow && (
                    <p className="eyebrow flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="size-1.5 rounded-full bg-[#ffb300]"
                      />
                      {activeSlide.eyebrow}
                    </p>
                  )}
                  <h1
                    id={headingId}
                    className="text-balance text-[32px] font-medium leading-[1.04] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl"
                  >
                    {activeSlide.title}
                  </h1>
                  {activeSlide.subtitle && (
                    <p
                      className={cn(
                        'max-w-[46ch] text-pretty text-sm leading-relaxed lg:text-base',
                        activeSlide.textColor === 'white'
                          ? 'text-white/90'
                          : 'text-black/80',
                      )}
                    >
                      {activeSlide.subtitle}
                    </p>
                  )}
                  {activeSlide.cta && (
                    <Link
                      href={withLocalePath(activeSlide.cta.href, locale)}
                      className={buttonClasses({
                        variant: activeSlide.textColor === 'white' ? 'inverse' : 'outline',
                        className: cn(
                          'group mt-1 rounded-full px-7',
                          activeSlide.textColor === 'black'
                            ? 'border-black bg-white/90 text-black backdrop-blur-md hover:border-[#ffb300] hover:bg-[#ffb300] hover:text-black'
                            : 'hover:border-[#ffb300] hover:bg-[#ffb300] hover:text-black',
                        ),
                      })}
                    >
                      <span>{activeSlide.cta.label}</span>
                      <ArrowRight
                        aria-hidden="true"
                        className="size-3.5 transition-transform duration-200 ease-editorial group-hover:translate-x-0.5"
                        strokeWidth={1.75}
                      />
                    </Link>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Subtle carousel indicators */}
          <div
            role="tablist"
            aria-label={isEn ? 'Featured highlights' : 'Destaques'}
            onKeyDown={handleTablistKeyDown}
            className="absolute bottom-2 right-2 z-10 flex items-center sm:bottom-4 sm:right-5 lg:right-9"
          >
            {slides.map((slide, index) => {
              const isActive = index === activeIndex
              return (
                <button
                  key={slide.id}
                  ref={(el) => {
                    tabRefs.current[index] = el
                  }}
                  type="button"
                  role="tab"
                  tabIndex={isActive ? 0 : -1}
                  aria-selected={isActive}
                  aria-controls={slidePanelId}
                  aria-label={
                    isEn
                      ? `Slide ${index + 1} of ${slides.length}: ${slide.title}`
                      : `Slide ${index + 1} de ${slides.length}: ${slide.title}`
                  }
                  onClick={() => goToSlide(index)}
                  className="mv-no-select flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'block h-2 rounded-full transition-all duration-300 ease-editorial',
                      isActive
                        ? 'w-7 bg-[#ffb300]'
                        : activeSlide.textColor === 'white'
                          ? 'w-2 bg-white/45 hover:bg-white/80'
                          : 'w-2 bg-black/30 hover:bg-black/60',
                    )}
                  />
                </button>
              )
            })}
          </div>
        </div>
      </SoftCard>
    </section>
  )
}
