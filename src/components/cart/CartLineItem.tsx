'use client'

import { Minus, Plus, Trash2 } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { formatMoney } from '@/lib/format'
import { localizeOptionValue } from '@/lib/i18n/catalog-pt'
import { withLocalePath } from '@/lib/i18n/config'
import type { CartLine } from '@/lib/shopify/types'
import { cn } from '@/lib/utils'

const stepButtonClass =
  'mv-no-select flex size-11 items-center justify-center rounded-full text-foreground transition-all duration-150 ease-editorial hover:bg-black/[0.05] active:scale-95 disabled:cursor-not-allowed disabled:opacity-35'

type CartLineItemProps = {
  line: CartLine
  isPending: boolean
  maxQuantity: number
  onUpdateQuantity: (lineId: string, quantity: number) => void
  onRemove: (lineId: string) => void
  onNavigate: () => void
}

export function CartLineItem({
  line,
  isPending,
  maxQuantity,
  onUpdateQuantity,
  onRemove,
  onNavigate,
}: CartLineItemProps) {
  const { locale } = useLocale()
  const isEn = locale === 'en'
  const { merchandise } = line
  const image = merchandise.image ?? merchandise.product.featuredImage
  const productTitle = merchandise.product.title
  const options = merchandise.selectedOptions
    .map((option) => localizeOptionValue(option.value, locale))
    .join(' · ')
  const productHref = withLocalePath(`/product/${merchandise.product.handle}`, locale)
  const isSingle = line.quantity <= 1

  return (
    <li className={cn('mv-soft-raised-sm flex gap-3.5 rounded-[22px] p-3', isPending && 'opacity-60')}>
      <Link
        href={productHref}
        onClick={onNavigate}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block h-[96px] w-[78px] shrink-0 overflow-hidden rounded-[14px] bg-surface shadow-[inset_1px_1px_2px_rgba(0,0,0,0.06)] sm:h-[112px] sm:w-[90px]"
      >
        {image && (
          <Image
            src={image.url}
            alt=""
            fill
            sizes="(min-width: 640px) 90px, 78px"
            className="object-cover"
          />
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex min-w-0 flex-col">
            <Link
              href={productHref}
              onClick={onNavigate}
              className="eyebrow flex min-h-11 items-center truncate text-foreground transition-colors duration-150 ease-editorial hover:text-foreground/65"
            >
              {productTitle}
            </Link>
            {options && <p className="-mt-1 text-xs text-foreground/65">{options}</p>}
          </div>
          <span className="shrink-0 pt-3 text-xs font-semibold tabular-nums text-foreground">
            {formatMoney(line.cost.totalAmount, locale)}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2.5 pt-2.5">
          <div
            role="group"
            aria-label={isEn ? `Quantity for ${productTitle}` : `Quantidade de ${productTitle}`}
            className="mv-soft-inset inline-flex items-center rounded-full p-0.5"
          >
            <button
              type="button"
              onClick={() =>
                isSingle ? onRemove(line.id) : onUpdateQuantity(line.id, line.quantity - 1)
              }
              disabled={isPending}
              aria-label={
                isSingle
                  ? isEn
                    ? `Remove ${productTitle}`
                    : `Remover ${productTitle}`
                  : isEn
                    ? 'Decrease quantity'
                    : 'Diminuir quantidade'
              }
              className={stepButtonClass}
            >
              {isSingle ? (
                <Trash2 aria-hidden="true" className="size-4" strokeWidth={1.5} />
              ) : (
                <Minus aria-hidden="true" className="size-4" strokeWidth={1.5} />
              )}
            </button>
            <span
              aria-live="polite"
              className="flex h-11 w-7 items-center justify-center text-xs font-medium tabular-nums text-foreground"
            >
              {line.quantity}
            </span>
            <button
              type="button"
              onClick={() => onUpdateQuantity(line.id, line.quantity + 1)}
              disabled={isPending || line.quantity >= maxQuantity}
              aria-label={isEn ? 'Increase quantity' : 'Aumentar quantidade'}
              className={stepButtonClass}
            >
              <Plus aria-hidden="true" className="size-4" strokeWidth={1.5} />
            </button>
          </div>

          {!isSingle && (
            <button
              type="button"
              onClick={() => onRemove(line.id)}
              disabled={isPending}
              className="mv-no-select inline-flex h-11 items-center px-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-foreground/65 underline underline-offset-4 transition-colors duration-150 ease-editorial hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isEn ? 'Remove' : 'Remover'}
            </button>
          )}
        </div>
      </div>
    </li>
  )
}
