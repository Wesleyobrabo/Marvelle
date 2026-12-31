'use client'

import { AnimatePresence, motion, type Transition } from 'motion/react'
import {
  Children,
  cloneElement,
  useEffect,
  useId,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react'
import { cn } from '@/lib/utils'

type AnimatedChildProps = {
  'data-id': string
  className?: string
  children?: ReactNode
  onClick?: () => void
  onMouseEnter?: () => void
  onMouseLeave?: () => void
  'data-checked'?: string
}

export type AnimatedBackgroundProps = {
  children: ReactElement<AnimatedChildProps>[] | ReactElement<AnimatedChildProps>
  value?: string
  defaultValue?: string
  onValueChange?: (newActiveId: string | null) => void
  className?: string
  transition?: Transition
  enableHover?: boolean
}

export function AnimatedBackground({
  children,
  value,
  defaultValue,
  onValueChange,
  className,
  transition,
  enableHover = false,
}: AnimatedBackgroundProps) {
  const [internalId, setInternalId] = useState<string | null>(defaultValue ?? null)
  const uniqueId = useId()

  const activeId = value !== undefined ? value : internalId

  const handleSetActiveId = (id: string | null) => {
    if (value === undefined) {
      setInternalId(id)
    }
    onValueChange?.(id)
  }

  useEffect(() => {
    if (value === undefined && defaultValue !== undefined) {
      setInternalId(defaultValue)
    }
  }, [value, defaultValue])

  return Children.map(children, (child, index) => {
    const id = child.props['data-id']

    const interactionProps = enableHover
      ? {
          onMouseEnter: () => handleSetActiveId(id),
          onMouseLeave: () => handleSetActiveId(null),
        }
      : {
          onClick: () => {
            child.props.onClick?.()
            handleSetActiveId(id)
          },
        }

    return cloneElement(
      child,
      {
        key: index,
        className: cn('relative inline-flex', child.props.className),
        'data-checked': activeId === id ? 'true' : 'false',
        ...interactionProps,
      },
      <>
        <AnimatePresence initial={false}>
          {activeId === id && (
            <motion.div
              layoutId={`background-${uniqueId}`}
              className={cn('absolute inset-0', className)}
              transition={transition}
              initial={{ opacity: defaultValue || value ? 1 : 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
          )}
        </AnimatePresence>
        <span className="relative z-10 inline-flex items-center justify-center gap-1.5">
          {child.props.children}
        </span>
      </>,
    )
  })
}
