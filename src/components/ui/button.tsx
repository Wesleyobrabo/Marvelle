import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

type ButtonVariant = 'primary' | 'outline' | 'subtle' | 'inverse' | 'ghost'
type ButtonSize = 'default' | 'sm' | 'icon'

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'mv-btn-3d-dark',
  outline: 'mv-btn-3d-light',
  subtle: 'mv-btn-3d-light',
  inverse: 'mv-btn-3d-inverse',
  ghost:
    'mv-no-select bg-transparent text-foreground hover:bg-black/[0.04] active:scale-[0.97]',
}

const sizeClasses: Record<ButtonSize, string> = {
  default: 'h-12 px-6 text-xs',
  sm: 'h-11 px-4 text-[11px]',
  icon: 'size-11',
}

export function buttonClasses({
  variant = 'primary',
  size = 'default',
  className,
}: {
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
} = {}): string {
  return cn(
    'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold uppercase tracking-[0.08em] transition-all duration-150 ease-editorial disabled:cursor-not-allowed disabled:opacity-40',
    variantClasses[variant],
    sizeClasses[size],
    className,
  )
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize
}

export function Button({
  variant = 'primary',
  size = 'default',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, className })}
      {...props}
    />
  )
}
