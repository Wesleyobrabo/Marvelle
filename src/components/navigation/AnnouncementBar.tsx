'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { cn } from '@/lib/utils'

const BASE_ROTATION_MS = 5000
const PAN_SPEED_PX_PER_SEC = 34
const PAN_HOLD_MS = 1800

export function AnnouncementBar({ messages }: { messages: string[] }) {
  const { dict } = useLocale()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [overflowPx, setOverflowPx] = useState(0)

  const viewportRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  const count = messages.length
  const activeIndex = count > 0 ? index % count : 0
  const activeMessage = count > 0 ? messages[activeIndex] : ''

  useLayoutEffect(() => {
    const measure = () => {
      const viewport = viewportRef.current
      const content = contentRef.current
      if (!viewport || !content) return
      const diff = Math.ceil(content.scrollWidth - viewport.clientWidth)
      setOverflowPx(diff > 4 ? diff + 16 : 0)
    }

    measure()
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    if (observer && viewportRef.current) observer.observe(viewportRef.current)
    return () => observer?.disconnect()
  }, [activeMessage])

  const isOverflowing = overflowPx > 0
  const panDurationMs = isOverflowing
    ? Math.max(3600, Math.round((overflowPx / PAN_SPEED_PX_PER_SEC) * 1000) + PAN_HOLD_MS)
    : 0
  const rotationDelayMs = isOverflowing
    ? Math.max(BASE_ROTATION_MS, panDurationMs + 500)
    : BASE_ROTATION_MS

  useEffect(() => {
    if (count <= 1 || paused) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timer = window.setTimeout(() => {
      setIndex((current) => (current + 1) % count)
    }, rotationDelayMs)

    return () => window.clearTimeout(timer)
  }, [activeIndex, count, paused, rotationDelayMs])

  if (count === 0) return null

  const goTo = (next: number) => setIndex((next + count) % count)

  const panStyle: CSSProperties | undefined = isOverflowing
    ? ({
        '--mv-pan-distance': `-${overflowPx}px`,
        animation: `mv-announcement-pan ${panDurationMs}ms linear 1 forwards`,
        animationPlayState: paused ? 'paused' : 'running',
      } as CSSProperties)
    : undefined

  return (
    <aside
      aria-label={dict.nav.announcementsAria}
      className="relative flex h-[36px] items-center justify-center border-b border-white/[0.06] bg-[#0a0a0a] text-[#ffffff]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative flex h-full w-full max-w-[1600px] items-center justify-center px-3 lg:px-14">
        <div
          ref={viewportRef}
          className={cn(
            'flex h-full w-full items-center overflow-hidden',
            isOverflowing
              ? 'justify-start [mask-image:linear-gradient(to_right,transparent,black_14px,black_calc(100%-14px),transparent)]'
              : 'justify-center',
          )}
        >
          <div
            key={`${activeIndex}-${overflowPx}`}
            ref={contentRef}
            style={panStyle}
            className="inline-flex shrink-0 animate-in items-center gap-2 whitespace-nowrap px-2 fade-in duration-200 will-change-transform"
          >
            <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-[#ffb300]" />
            <span className="text-[11px] font-medium uppercase tracking-[0.1em]">
              {activeMessage}
            </span>
          </div>
        </div>

        {count > 1 && (
          <>
            <button
              type="button"
              aria-label={dict.nav.prevAnnouncement}
              onClick={() => goTo(activeIndex - 1)}
              className="absolute left-2 top-0 hidden h-full w-10 items-center justify-center text-white/65 transition-colors duration-150 ease-editorial hover:text-[#ffb300] lg:flex xl:left-6"
            >
              <ChevronLeft aria-hidden="true" className="size-4" strokeWidth={1.25} />
            </button>
            <button
              type="button"
              aria-label={dict.nav.nextAnnouncement}
              onClick={() => goTo(activeIndex + 1)}
              className="absolute right-2 top-0 hidden h-full w-10 items-center justify-center text-white/65 transition-colors duration-150 ease-editorial hover:text-[#ffb300] lg:flex xl:right-6"
            >
              <ChevronRight aria-hidden="true" className="size-4" strokeWidth={1.25} />
            </button>
          </>
        )}
      </div>
    </aside>
  )
}
