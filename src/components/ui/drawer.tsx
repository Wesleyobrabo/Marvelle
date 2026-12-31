'use client'

import * as Dialog from '@radix-ui/react-dialog'
import type { ComponentPropsWithoutRef, ElementRef } from 'react'
import { forwardRef } from 'react'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { cn } from '@/lib/utils'

export const Drawer = Dialog.Root
export const DrawerTrigger = Dialog.Trigger
export const DrawerClose = Dialog.Close
export const DrawerTitle = Dialog.Title
export const DrawerDescription = Dialog.Description

type DrawerContentProps = ComponentPropsWithoutRef<typeof Dialog.Content> & {
  /**
   * responsive — bottom sheet on mobile, right-hand panel on desktop (bag, filters)
   * modal      — bottom sheet on mobile, centred dialog on desktop (search)
   * bottom     — bottom sheet on every breakpoint (mobile menu)
   * dock       — rounded frosted iOS-style pull-up quick dock
   */
  layout?: 'responsive' | 'modal' | 'bottom' | 'dock'
}

export const DrawerContent = forwardRef<
  ElementRef<typeof Dialog.Content>,
  DrawerContentProps
>(function DrawerContent({ layout = 'responsive', className, children, ...props }, ref) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="drawer-overlay" data-layout={layout} />
      <Dialog.Content
        ref={ref}
        data-layout={layout}
        className={cn('drawer-panel', className)}
        {...props}
      >
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  )
})

type DrawerCloseButtonProps = ComponentPropsWithoutRef<typeof Dialog.Close> & {
  label?: string
}

export function DrawerCloseButton({
  label,
  className,
  children,
  ...props
}: DrawerCloseButtonProps) {
  const { dict } = useLocale()
  const ariaLabel = label ?? dict.common.close

  return (
    <Dialog.Close
      aria-label={ariaLabel}
      className={cn(
        'mv-soft-raised-sm mv-soft-press inline-flex size-9 shrink-0 items-center justify-center rounded-full text-foreground',
        className,
      )}
      {...props}
    >
      {children ?? (
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
        >
          <path d="M3 3l10 10M13 3L3 13" />
        </svg>
      )}
    </Dialog.Close>
  )
}
