/*
 * From Uiverse.io by adamgiebl - https://uiverse.io/adamgiebl/strong-zebra-87
 * MIT License, Copyright (c) adamgiebl (Adam Giebl)
 */

import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/lib/utils'

type SoftCardProps<T extends 'div' | 'article' | 'section' = 'div'> = {
  as?: T
  interactive?: boolean
  className?: string
} & ComponentPropsWithoutRef<T>

export function SoftCard<T extends 'div' | 'article' | 'section' = 'div'>({
  as,
  interactive = false,
  className,
  children,
  ...props
}: SoftCardProps<T>) {
  const Component = as ?? 'div'
  return (
    <Component
      className={cn(
        'mv-soft-card',
        interactive && 'mv-soft-card-interactive',
        className,
      )}
      {...(props as ComponentPropsWithoutRef<'div'>)}
    >
      {children}
    </Component>
  )
}
