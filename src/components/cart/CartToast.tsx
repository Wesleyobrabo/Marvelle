'use client'

import { Check, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { useCookieConsent } from '@/components/legal/CookieConsent'
import { cn } from '@/lib/utils'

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
  const { locale, dict } = useLocale()
  const { isBannerOpen } = useCookieConsent()
  const isEn = locale === 'en'

  return (
    <div
      aria-live="polite"
      className={cn(
        'pointer-events-none fixed right-6 z-50 hidden w-[380px] transition-[bottom] duration-200 ease-editorial lg:block',
        isBannerOpen ? 'bottom-64' : 'bottom-6',
      )}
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
            className="pointer-events-auto flex items-center justify-between gap-2.5 rounded-full bg-foreground py-2 pl-3 pr-2 text-background shadow-[0_10px_30px_rgba(0,0,0,0.18)]"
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

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={onViewBag}
                className="mv-btn-3d-inverse mv-no-select shrink-0 rounded-full px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.09em]"
              >
                {isEn ? 'View bag' : 'Ver Saco'}
              </button>
              <button
                type="button"
                onClick={onDismiss}
                aria-label={dict.common.close}
                className="mv-btn-3d-inverse mv-no-select flex size-8 shrink-0 items-center justify-center rounded-full"
              >
                <X aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
