'use client'

import { Check } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useLocale } from '@/components/i18n/LocaleProvider'

export type CartToastData = {
  id: number
  label?: string
}

export function CartToast({
  toast,
  onDismiss,
  onViewBag,
}: {
  toast: CartToastData | null
  onDismiss: () => void
  onViewBag: () => void
}) {
  const { locale } = useLocale()
  const isEn = locale === 'en'

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-6 right-6 z-50 hidden w-[360px] lg:block"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={onDismiss}
            className="pointer-events-auto flex items-center justify-between gap-3 rounded-full bg-foreground py-2 pl-3 pr-2 text-background shadow-[0_10px_30px_rgba(0,0,0,0.18)]"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-background/15">
                <Check aria-hidden="true" className="size-3.5" strokeWidth={2} />
              </span>
              <div className="flex min-w-0 flex-col leading-tight">
                <span className="text-[11px] font-medium uppercase tracking-[0.08em]">
                  {isEn ? 'Added to bag' : 'Adicionado ao Saco'}
                </span>
                {toast.label && (
                  <span className="truncate text-[11px] text-background/70">
                    {toast.label}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                onViewBag()
              }}
              className="shrink-0 rounded-full bg-background/15 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.09em] text-background transition-all duration-150 hover:bg-background/25 active:scale-95"
            >
              {isEn ? 'View bag' : 'Ver Saco'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
