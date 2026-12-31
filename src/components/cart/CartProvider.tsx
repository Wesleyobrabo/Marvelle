'use client'

import useSWR from 'swr'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  addToCartAction,
  clearCartAction,
  getCartAction,
  removeCartLineAction,
  updateCartLineAction,
} from '@/app/actions/cart'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { notifyDock } from '@/lib/dock-notify'
import type { Cart } from '@/lib/shopify/types'
import { CartToast, type CartToastData } from './CartToast'

const GENERIC_ERROR = 'Something went wrong while updating your bag. Please try again.'
const TOAST_DURATION_MS = 3400

type AddItemOptions = {
  openDrawer?: boolean
  label?: string
}

type CartContextValue = {
  cart: Cart | null
  isCartLoading: boolean
  itemCount: number
  freeShippingThreshold: number
  isOpen: boolean
  openCart: () => void
  closeCart: () => void
  addingVariantId: string | null
  pendingLineIds: string[]
  addItem: (variantId: string, quantity?: number, options?: AddItemOptions) => Promise<boolean>
  updateItem: (lineId: string, quantity: number) => Promise<void>
  removeItem: (lineId: string) => Promise<void>
  clearCart: () => Promise<boolean>
  error: string | null
  clearError: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function useCart(): CartContextValue {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used inside CartProvider')
  }
  return context
}

export function CartProvider({
  freeShippingThreshold,
  children,
}: {
  freeShippingThreshold: number
  children: ReactNode
}) {
  const { locale } = useLocale()
  const { data, isLoading, mutate } = useSWR<Cart | null>(
    'marvelle-cart',
    () => getCartAction(),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      shouldRetryOnError: false,
    },
  )

  const [isOpen, setIsOpen] = useState(false)
  const [addingVariantId, setAddingVariantId] = useState<string | null>(null)
  const [pendingLineIds, setPendingLineIds] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<CartToastData | null>(null)
  const toastTimer = useRef<number | null>(null)

  const dismissToast = useCallback(() => {
    if (toastTimer.current !== null) {
      window.clearTimeout(toastTimer.current)
      toastTimer.current = null
    }
    setToast(null)
  }, [])

  const showToast = useCallback((label?: string) => {
    if (toastTimer.current !== null) {
      window.clearTimeout(toastTimer.current)
    }
    setToast({ id: Date.now(), label })
    toastTimer.current = window.setTimeout(() => {
      setToast(null)
      toastTimer.current = null
    }, TOAST_DURATION_MS)
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimer.current !== null) {
        window.clearTimeout(toastTimer.current)
      }
    }
  }, [])

  const openCart = useCallback(() => {
    dismissToast()
    setIsOpen(true)
  }, [dismissToast])
  const closeCart = useCallback(() => setIsOpen(false), [])
  const clearError = useCallback(() => setError(null), [])

  const addItem = useCallback(
    async (
      variantId: string,
      quantity = 1,
      options?: AddItemOptions,
    ): Promise<boolean> => {
      setAddingVariantId(variantId)
      setError(null)
      const shouldOpenDrawer = options?.openDrawer ?? true
      try {
        const result = await addToCartAction({ variantId, quantity })
        if (result.error || !result.cart) {
          setError(result.error ?? 'Unable to add this item. Please try again.')
          setIsOpen(true)
          return false
        }
        await mutate(result.cart, { revalidate: false })
        if (shouldOpenDrawer) {
          dismissToast()
          setIsOpen(true)
        } else {
          showToast(options?.label)
          notifyDock({
            kind: 'bag',
            message:
              locale === 'en'
                ? options?.label
                  ? `Added · ${options.label}`
                  : 'Added to bag'
                : options?.label
                  ? `No Saco · ${options.label}`
                  : 'Adicionado ao Saco',
            action: 'cart',
          })
        }
        return true
      } catch (caughtError) {
        console.error('[cart] addItem failed:', caughtError)
        setError(GENERIC_ERROR)
        setIsOpen(true)
        return false
      } finally {
        setAddingVariantId(null)
      }
    },
    [mutate, dismissToast, showToast, locale],
  )

  const updateItem = useCallback(
    async (lineId: string, quantity: number): Promise<void> => {
      if (quantity === 0) {
        setPendingLineIds((current) =>
          current.includes(lineId) ? current : [...current, lineId],
        )
        setError(null)
        try {
          const result = await removeCartLineAction({ lineId })
          if (result.error) setError(result.error)
          else await mutate(result.cart, { revalidate: false })
        } catch (caughtError) {
          console.error('[cart] updateItem (remove) failed:', caughtError)
          setError(GENERIC_ERROR)
        } finally {
          setPendingLineIds((current) => current.filter((id) => id !== lineId))
        }
        return
      }

      setPendingLineIds((current) =>
        current.includes(lineId) ? current : [...current, lineId],
      )
      setError(null)
      try {
        const result = await updateCartLineAction({ lineId, quantity })
        if (result.error) setError(result.error)
        else await mutate(result.cart, { revalidate: false })
      } catch (caughtError) {
        console.error('[cart] updateItem failed:', caughtError)
        setError(GENERIC_ERROR)
      } finally {
        setPendingLineIds((current) => current.filter((id) => id !== lineId))
      }
    },
    [mutate],
  )

  const removeItem = useCallback(
    async (lineId: string): Promise<void> => {
      setPendingLineIds((current) =>
        current.includes(lineId) ? current : [...current, lineId],
      )
      setError(null)
      try {
        const result = await removeCartLineAction({ lineId })
        if (result.error) setError(result.error)
        else await mutate(result.cart, { revalidate: false })
      } catch (caughtError) {
        console.error('[cart] removeItem failed:', caughtError)
        setError(GENERIC_ERROR)
      } finally {
        setPendingLineIds((current) => current.filter((id) => id !== lineId))
      }
    },
    [mutate],
  )

  const clearCart = useCallback(async (): Promise<boolean> => {
    setError(null)
    try {
      const result = await clearCartAction()
      if (result.error) {
        setError(result.error)
        return false
      }
      await mutate(result.cart, { revalidate: false })
      return true
    } catch (caughtError) {
      console.error('[cart] clearCart failed:', caughtError)
      setError(GENERIC_ERROR)
      return false
    }
  }, [mutate])

  const value = useMemo<CartContextValue>(
    () => ({
      cart: data ?? null,
      isCartLoading: isLoading,
      itemCount: data?.totalQuantity ?? 0,
      freeShippingThreshold,
      isOpen,
      openCart,
      closeCart,
      addingVariantId,
      pendingLineIds,
      addItem,
      updateItem,
      removeItem,
      clearCart,
      error,
      clearError,
    }),
    [
      data,
      isLoading,
      freeShippingThreshold,
      isOpen,
      openCart,
      closeCart,
      addingVariantId,
      pendingLineIds,
      addItem,
      updateItem,
      removeItem,
      clearCart,
      error,
      clearError,
    ],
  )

  return (
    <CartContext.Provider value={value}>
      {children}
      <CartToast
        toast={toast}
        onDismiss={dismissToast}
        onViewBag={openCart}
      />
    </CartContext.Provider>
  )
}
