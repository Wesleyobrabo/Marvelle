'use client'

import Image from 'next/image'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocale } from '@/components/i18n/LocaleProvider'
import type { ProductImage } from '@/lib/shopify/types'
import { cn } from '@/lib/utils'

export function ProductGallery({
  images,
  title,
  activeImageUrl,
}: {
  images: ProductImage[]
  title: string
  activeImageUrl?: string | null
}) {
  const { dict } = useLocale()
  const t = dict.product
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  const displayImages = useMemo(() => {
    if (!activeImageUrl) return images
    if (images.some((image) => image.url === activeImageUrl)) return images
    return [
      {
        url: activeImageUrl,
        altText: title,
        width: 1200,
        height: 1500,
      },
      ...images,
    ]
  }, [images, activeImageUrl, title])

  useEffect(() => {
    if (!activeImageUrl) return
    const targetIndex = displayImages.findIndex((image) => image.url === activeImageUrl)
    if (targetIndex < 0) return

    setActiveIndex(targetIndex)
    const el = scrollerRef.current
    if (el && el.clientWidth > 0 && el.scrollWidth > el.clientWidth) {
      el.scrollTo({ left: targetIndex * el.clientWidth, behavior: 'smooth' })
    }
  }, [activeImageUrl, displayImages])

  if (displayImages.length === 0) {
    return (
      <div
        aria-hidden="true"
        className="mv-soft-card aspect-[4/5] w-full"
      />
    )
  }

  const handleScroll = () => {
    const el = scrollerRef.current
    if (!el || el.clientWidth === 0) return
    const next = Math.round(el.scrollLeft / el.clientWidth)
    const clamped = Math.max(0, Math.min(displayImages.length - 1, next))
    if (clamped !== activeIndex) setActiveIndex(clamped)
  }

  const scrollToSlide = (index: number) => {
    const el = scrollerRef.current
    if (!el) return
    el.scrollTo({ left: index * el.clientWidth, behavior: 'smooth' })
    setActiveIndex(index)
  }

  return (
    <div className="relative">
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        role="group"
        aria-label={t.galleryAria(title)}
        className="no-scrollbar flex snap-x snap-mandatory gap-0 overflow-x-auto rounded-[24px] lg:grid lg:grid-cols-2 lg:gap-4 lg:overflow-visible"
      >
        {displayImages.map((image, index) => {
          const isHighlighted = Boolean(activeImageUrl && image.url === activeImageUrl)
          return (
            <figure
              key={`${image.url}-${index}`}
              className={cn(
                'relative aspect-[4/5] w-full shrink-0 snap-center overflow-hidden bg-surface transition-shadow duration-200 lg:w-auto lg:rounded-[26px] lg:bg-[#ffffff] lg:p-2.5 lg:shadow-[12px_12px_24px_rgba(0,0,0,0.16),-12px_-12px_24px_#ffffff]',
                isHighlighted && 'lg:ring-2 lg:ring-[#ffb300]',
              )}
            >
              <div className="relative size-full overflow-hidden lg:rounded-[18px]">
                <Image
                  src={image.url}
                  alt={image.altText || t.imageAltFallback(title, index + 1)}
                  fill
                  priority={index === 0}
                  sizes="(min-width: 1024px) 36vw, 100vw"
                  className="object-cover"
                />
              </div>
            </figure>
          )
        })}
      </div>

      {displayImages.length > 1 && (
        <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-background/90 px-2.5 py-0.5 shadow-[0_4px_14px_rgba(0,0,0,0.12)] backdrop-blur-md lg:hidden">
          <div className="flex items-center" role="tablist" aria-label={t.gallerySlidesAria}>
            {displayImages.map((_, index) => {
              const active = index === activeIndex
              return (
                <button
                  key={index}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={t.viewImageAria(index + 1)}
                  onClick={() => scrollToSlide(index)}
                  className="mv-no-select flex h-8 min-w-[24px] items-center justify-center rounded-full"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'block h-1.5 rounded-full transition-all duration-200',
                      active ? 'w-5 bg-[#ffb300]' : 'w-1.5 bg-foreground/30',
                    )}
                  />
                </button>
              )
            })}
          </div>
          <span
            aria-live="polite"
            className="pr-1 text-[10px] font-semibold tabular-nums text-foreground/80"
          >
            {activeIndex + 1} / {displayImages.length}
          </span>
        </div>
      )}
    </div>
  )
}
