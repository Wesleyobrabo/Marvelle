'use client'

import { useUser } from '@clerk/nextjs'
import { Heart } from 'lucide-react'
import { useEffect, useState, type MouseEvent } from 'react'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { notifyDock } from '@/lib/dock-notify'
import { cn } from '@/lib/utils'

const STORAGE_KEY = 'marvelle_wishlist'

function readLocalWishlist(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

function writeLocalWishlist(handles: string[]) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(handles))
  } catch {
    // Ignore storage quota errors
  }
}

type WishlistButtonProps = (
  | { handle: string; productHandle?: never }
  | { productHandle: string; handle?: never }
) & {
  productTitle: string
  className?: string
}

export function WishlistButton({
  handle,
  productHandle,
  productTitle,
  className,
}: WishlistButtonProps) {
  const resolvedHandle = productHandle ?? handle ?? ''
  const { user, isSignedIn } = useUser()
  const { locale } = useLocale()
  const isEn = locale === 'en'

  const [localList, setLocalList] = useState<string[]>([])
  const [optimisticSaved, setOptimisticSaved] = useState<boolean | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setLocalList(readLocalWishlist())
    const sync = () => setLocalList(readLocalWishlist())
    window.addEventListener('marvelle:wishlist-change', sync)
    return () => window.removeEventListener('marvelle:wishlist-change', sync)
  }, [])

  const clerkMetadata = (user?.unsafeMetadata ?? {}) as { wishlist?: string[] }
  const serverList = Array.isArray(clerkMetadata.wishlist)
    ? clerkMetadata.wishlist
    : []

  const activeList = isSignedIn ? serverList : localList
  const isSaved = optimisticSaved ?? activeList.includes(resolvedHandle)

  const handleToggle = async (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    event.stopPropagation()
    if (saving) return

    const nextSaved = !isSaved
    const nextList = nextSaved
      ? Array.from(new Set([resolvedHandle, ...activeList]))
      : activeList.filter((item) => item !== resolvedHandle)

    setOptimisticSaved(nextSaved)
    notifyDock({
      kind: 'heart',
      message: nextSaved
        ? isEn
          ? 'Added to favourites'
          : 'Adicionado aos favoritos'
        : isEn
          ? 'Removed from favourites'
          : 'Removido dos favoritos',
      action: nextSaved ? 'account' : undefined,
    })

    if (isSignedIn && user) {
      setSaving(true)
      try {
        await user.update({
          unsafeMetadata: {
            ...clerkMetadata,
            wishlist: nextList,
          },
        })
      } catch {
        setOptimisticSaved(null)
      } finally {
        setSaving(false)
        setOptimisticSaved(null)
      }
      return
    }

    writeLocalWishlist(nextList)
    setLocalList(nextList)
    setOptimisticSaved(null)
    window.dispatchEvent(new Event('marvelle:wishlist-change'))
  }

  return (
    <button
      type="button"
      onClick={(event) => void handleToggle(event)}
      disabled={saving}
      aria-pressed={isSaved}
      aria-label={
        isSaved
          ? isEn
            ? `Remove ${productTitle} from wishlist`
            : `Remover ${productTitle} dos favoritos`
          : isEn
            ? `Save ${productTitle} to wishlist`
            : `Guardar ${productTitle} nos favoritos`
      }
      className={cn(
        "mv-no-select relative flex size-10 items-center justify-center rounded-full border border-black/10 bg-[#ffffff]/85 backdrop-blur-md transition-all duration-150 before:absolute before:-inset-1 before:content-[''] hover:bg-[#ffffff] active:scale-90 disabled:opacity-60",
        className,
      )}
    >
      <Heart
        aria-hidden="true"
        className={cn(
          'size-4 transition-colors duration-150',
          isSaved ? 'fill-[#ffb300] text-[#ffb300]' : 'text-foreground/75',
        )}
        strokeWidth={1.8}
      />
    </button>
  )
}
