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
  updateCartNifAction,
} from '@/app/actions/cart'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { notifyDock } from '@/lib/dock-notify'
import type { Cart, CartLine } from '@/lib/shopify/types'
import { CartToast, type CartToastData } from './CartToast'

const TOAST_DURATION_MS = 3400

function recomputeCart(cart: Cart, nextLines: CartLine[]): Cart {
  const totalQuantity = nextLines.reduce((sum, line) => sum + line.quantity, 0)
  const subtotal = nextLines.reduce(
    (sum, line) => sum + Number(line.cost.totalAmount.amount),
    0,
  )
  const currencyCode = cart.cost.subtotalAmount.currencyCode
  const formattedSubtotal = subtotal.toFixed(2)

  return {
    ...cart,
    totalQuantity,
    lines: nextLines,
    cost: {
      ...cart.cost,
      subtotalAmount: { amount: formattedSubtotal, currencyCode },
      totalAmount: { amount: formattedSubtotal, currencyCode },
    },
  }
}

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
  isUpdatingNif: boolean
  addItem: (variantId: string, quantity?: number, options?: AddItemOptions) => Promise<boolean>
  updateItem: (lineId: string, quantity: number) => Promise<void>
  removeItem: (lineId: string) => Promise<void>
  updateNif: (nif: string) => Promise<boolean>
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
  const { locale, dict } = useLocale()
  const t = dict.cart
  const { data, isLoading, mutate } = useSWR<Cart | null>(
    ['marvelle-cart', locale],
    () => getCartAction(),
    {
      revalidateOnFocus: true,
      revalidateOnReconnect: false,
      shouldRetryOnError: false,
    },
  )

  const [isOpen, setIsOpen] = useState(false)
  const [addingVariantId, setAddingVariantId] = useState<string | null>(null)
  const [pendingLineIds, setPendingLineIds] = useState<string[]>([])
  const [isUpdatingNif, setIsUpdatingNif] = useState(false)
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
          setError(result.error ?? t.unableToAdd)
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
            message: options?.label
              ? t.addedToastWithLabel(options.label)
              : t.addedToast,
            action: 'cart',
          })
        }
        return true
      } catch (caughtError) {
        console.error('[cart] addItem failed:', caughtError)
        setError(t.genericError)
        setIsOpen(true)
        return false
      } finally {
        setAddingVariantId(null)
      }
    },
    [mutate, dismissToast, showToast, t],
  )

  const updateItem = useCallback(
    async (lineId: string, quantity: number): Promise<void> => {
      const previousCart = data ?? null
      setPendingLineIds((current) =>
        current.includes(lineId) ? current : [...current, lineId],
      )
      setError(null)

      if (previousCart) {
        const nextLines =
          quantity === 0
            ? previousCart.lines.filter((line) => line.id !== lineId)
            : previousCart.lines.map((line) => {
                if (line.id !== lineId) return line
                const unitPrice = Number(line.merchandise.price.amount)
                return {
                  ...line,
                  quantity,
                  cost: {
                    totalAmount: {
                      ...line.cost.totalAmount,
                      amount: (unitPrice * quantity).toFixed(2),
                    },
                  },
                }
              })
        const optimisticCart = recomputeCart(previousCart, nextLines)
        void mutate(optimisticCart, { revalidate: false })
      }

      try {
        const result =
          quantity === 0
            ? await removeCartLineAction({ lineId })
            : await updateCartLineAction({ lineId, quantity })
        if (result.error) {
          await mutate(previousCart, { revalidate: false })
          setError(result.error)
        } else {
          await mutate(result.cart, { revalidate: false })
        }
      } catch (caughtError) {
        console.error(
          quantity === 0 ? '[cart] updateItem (remove) failed:' : '[cart] updateItem failed:',
          caughtError,
        )
        await mutate(previousCart, { revalidate: false })
        setError(t.genericError)
      } finally {
        setPendingLineIds((current) => current.filter((id) => id !== lineId))
      }
    },
    [data, mutate, t.genericError],
  )

  const removeItem = useCallback(
    async (lineId: string): Promise<void> => {
      const previousCart = data ?? null
      setPendingLineIds((current) =>
        current.includes(lineId) ? current : [...current, lineId],
      )
      setError(null)

      if (previousCart) {
        const optimisticCart = recomputeCart(
          previousCart,
          previousCart.lines.filter((line) => line.id !== lineId),
        )
        void mutate(optimisticCart, { revalidate: false })
      }

      try {
        const result = await removeCartLineAction({ lineId })
        if (result.error) {
          await mutate(previousCart, { revalidate: false })
          setError(result.error)
        } else {
          await mutate(result.cart, { revalidate: false })
        }
      } catch (caughtError) {
        console.error('[cart] removeItem failed:', caughtError)
        await mutate(previousCart, { revalidate: false })
        setError(t.genericError)
      } finally {
        setPendingLineIds((current) => current.filter((id) => id !== lineId))
      }
    },
    [data, mutate, t.genericError],
  )

  const updateNif = useCallback(
    async (nif: string): Promise<boolean> => {
      setIsUpdatingNif(true)
      setError(null)
      try {
        const result = await updateCartNifAction({ nif })
        if (result.error) {
          setError(result.error)
          return false
        }
        await mutate(result.cart, { revalidate: false })
        return true
      } catch (caughtError) {
        console.error('[cart] updateNif failed:', caughtError)
        setError(t.genericError)
        return false
      } finally {
        setIsUpdatingNif(false)
      }
    },
    [mutate, t.genericError],
  )

  const clearCart = useCallback(async (): Promise<boolean> => {
    const previousCart = data ?? null
    setError(null)

    if (previousCart) {
      const optimisticCart = recomputeCart(previousCart, [])
      void mutate(optimisticCart, { revalidate: false })
    }

    try {
      const result = await clearCartAction()
      if (result.error) {
        await mutate(previousCart, { revalidate: false })
        setError(result.error)
        return false
      }
      await mutate(result.cart, { revalidate: false })
      return true
    } catch (caughtError) {
      console.error('[cart] clearCart failed:', caughtError)
      await mutate(previousCart, { revalidate: false })
      setError(t.genericError)
      return false
    }
  }, [data, mutate, t.genericError])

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
      isUpdatingNif,
      addItem,
      updateItem,
      removeItem,
      updateNif,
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
      isUpdatingNif,
      addItem,
      updateItem,
      removeItem,
      updateNif,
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
