'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import type { ProductImage } from '@/lib/shopify/types'
import { cn } from '@/lib/utils'

export function ProductGallery({
  images,
  title,
}: {
  images: ProductImage[]
  title: string
}) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  if (images.length === 0) {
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
    const clamped = Math.max(0, Math.min(images.length - 1, next))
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
        aria-label={`${title} gallery`}
        className="no-scrollbar flex snap-x snap-mandatory gap-0 overflow-x-auto rounded-[24px] lg:grid lg:grid-cols-2 lg:gap-4 lg:overflow-visible"
      >
        {images.map((image, index) => (
          <figure
            key={`${image.url}-${index}`}
            className="relative aspect-[4/5] w-full shrink-0 snap-center overflow-hidden bg-surface lg:w-auto lg:rounded-[26px] lg:bg-[#ffffff] lg:p-2.5 lg:shadow-[12px_12px_24px_rgba(0,0,0,0.16),-12px_-12px_24px_#ffffff]"
          >
            <div className="relative size-full overflow-hidden lg:rounded-[18px]">
              <Image
                src={image.url}
                alt={image.altText || `${title} — image ${index + 1}`}
                fill
                priority={index === 0}
                sizes="(min-width: 1024px) 36vw, 100vw"
                className="object-cover"
              />
            </div>
          </figure>
        ))}
      </div>

      {images.length > 1 && (
        <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full bg-background/85 px-3 py-1.5 shadow-[0_2px_10px_rgba(0,0,0,0.08)] backdrop-blur-md lg:hidden">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Gallery slides">
            {images.map((_, index) => {
              const active = index === activeIndex
              return (
                <button
                  key={index}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`View image ${index + 1} of ${images.length}`}
                  onClick={() => scrollToSlide(index)}
                  className={cn(
                    'h-1.5 rounded-full transition-all duration-200',
                    active ? 'w-4 bg-foreground' : 'w-1.5 bg-foreground/30',
                  )}
                />
              )
            })}
          </div>
          <span
            aria-live="polite"
            className="text-[10px] font-medium tabular-nums text-foreground/75"
          >
            {activeIndex + 1} / {images.length}
          </span>
        </div>
      )}
    </div>
  )
}
