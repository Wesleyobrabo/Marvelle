'use client'

import { Radio as RadioPrimitive } from '@base-ui/react/radio'
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group'
import type React from 'react'
import { cn } from '@/lib/utils'

export function RadioGroup({
  className,
  ...props
}: RadioGroupPrimitive.Props): React.ReactElement {
  return (
    <RadioGroupPrimitive
      className={cn('flex flex-col gap-1', className)}
      data-slot="radio-group"
      {...props}
    />
  )
}

export function Radio({
  className,
  ...props
}: RadioPrimitive.Root.Props): React.ReactElement {
  return (
    <RadioPrimitive.Root
      className={cn(
        'relative inline-flex size-[18px] shrink-0 items-center justify-center rounded-full border border-foreground/30 bg-background outline-none transition-colors duration-150 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50 sm:size-4',
        className,
      )}
      data-slot="radio"
      {...props}
    >
      <RadioPrimitive.Indicator
        className="absolute -inset-px flex size-[18px] items-center justify-center rounded-full before:size-2 before:rounded-full before:bg-primary-foreground data-unchecked:hidden data-checked:bg-primary sm:size-4 sm:before:size-1.5"
        data-slot="radio-indicator"
      />
    </RadioPrimitive.Root>
  )
}

export { RadioGroupPrimitive, RadioPrimitive, Radio as RadioGroupItem }
