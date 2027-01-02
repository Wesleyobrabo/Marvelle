'use client'

import { Show, SignIn, UserProfile, useClerk, useUser } from '@clerk/nextjs'
import {
  Check,
  ExternalLink,
  Heart,
  LogOut,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useCart } from '@/components/cart/CartProvider'
import { LanguageSwitcher } from '@/components/i18n/LanguageSwitcher'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { buttonClasses } from '@/components/ui/button'
import { MarvelleLoader } from '@/components/ui/marvelle-loader'
import { formatMoney, moneyFromAmount } from '@/lib/format'
import { notifyDock } from '@/lib/dock-notify'
import { DEFAULT_CURRENCY, withLocalePath } from '@/lib/i18n/config'
import type { CustomerAccountData } from '@/lib/shopify/customer'
import type { Product } from '@/lib/shopify/types'
import { cn } from '@/lib/utils'

const MARK_PATH =
  'M442 4.02c-4.12.4-12.23 1.88-18 3.28-49.3 11.98-96.75 47.61-142.1 106.7-12.6 16.41-32.8 46.5-41.75 62.19l-9.34 16.31c-21.48 37.55-47.92 92.2-67.24 139-2.04 4.95-4.78 11.48-6.07 14.5-5.92 13.8-23.36 57.94-29.04 73.5l-7.14 19.5a2063 2063 0 0 0-6.82 19c-1.84 5.23-4.93 13.77-6.86 19-10.1 27.38-36.53 109.4-49.63 154l-7.4 25c-4.47 15.05-18.37 65.5-25.08 91-7.82 29.77-19.86 77.5-22.57 89.5-2.03 8.96-2.14 10.73-1.08 17 2.85 17 13.8 28 32.76 32.9 16.5 4.28 33.75-.56 43.29-12.12 4.23-5.14 7.2-13.68 12.14-34.78 3.83-16.4 11.62-47.76 15.28-61.5 2.94-11.04 7.8-28.7 10.18-37a2175 2175 0 0 0 5.85-21 3314 3314 0 0 1 21.23-73.5l8.36-27.5c14.51-47.87 36.72-114.88 50.54-152.5 2.02-5.5 5.93-16.3 8.7-24s6.5-18.05 8.31-23c4.26-11.7 18.1-47.07 20.03-51.2.82-1.75 3.9-8.95 6.85-16 6.88-16.4 18.2-41.54 23.36-51.8 2.2-4.4 5.8-11.6 7.98-16 17.37-35.05 32.6-58.46 46.99-72.17 7.29-6.95 11.33-8.83 18.95-8.81 8.83.02 13.51 3.48 18.6 13.72 16.04 32.24 21.26 143.11 13.18 279.76-2.53 42.71-8.31 103.29-12.98 136l-5.97 42a2273 2273 0 0 1-13.46 85.5c-8 45.96-10.05 57.23-12.6 69.5-1.44 6.88-5.92 28.7-9.97 48.5a7499 7499 0 0 1-22.09 105c-1.95 8.8-4.19 19.6-4.97 24-8.4 47.32 23.93 82.29 84.58 91.47 61.8 9.37 129.1-7.82 162.57-41.5 10.2-10.27 16.84-20.86 21.18-33.84 3.74-11.21 14-52.26 17.15-68.63 8.4-43.69 22.18-86.96 64.8-203.5C702.13 589 765.74 469.42 819.36 419.38c21.3-19.87 40.81-24.12 54.46-11.85 10.28 9.24 17.45 28.58 21.68 58.47 10.6 74.75-5.06 212.2-40.88 359-7.99 32.72-22.3 89.34-26.41 104.5-1.05 3.85-4.27 16-7.17 27-4.6 17.5-15.26 57.46-18 67.5-7.32 26.86 6.47 53.38 34.32 66 53.62 24.32 164.53 7.07 204.98-31.88 10.91-10.51 12.76-14.24 19.14-38.62l11.67-44.5c4.4-16.77 8.87-34.1 9.93-38.5s2.38-9.58 2.93-11.5a20278 20278 0 0 0 30.03-121.75c4.93-20.77 6.1-25.86 9.84-42.75 10.26-46.4 19.26-96.27 24.29-134.5 1.26-9.59 2.62-12.9 21.79-53 13.28-27.78 24.4-48.97 38.32-73 4.93-8.52 10.09-17.47 11.45-19.88 12.56-22.19 38.5-56.38 54.4-71.7 33.3-32.08 58.4-27.41 70.24 13.08 6.57 22.47 8.64 40.13 9.32 79.63.83 47.38-2.76 98.45-10.58 150.87l-2.61 17.5c-7.3 48.71-19 106.2-35 172-1.88 7.7-4.55 18.73-5.93 24.5a980 980 0 0 1-5.07 20c-1.4 5.23-5.7 21.88-9.57 37-9.97 38.98-16.63 64.54-20.58 79-9.6 35.13-8.4 53.1 4.63 69.5 29 36.48 121.39 40.25 194.3 7.93 21.27-9.44 39.15-23.35 45.05-35.07 2.93-5.8 7.9-22.18 13.04-42.86 1.91-7.7 4.45-17.6 5.64-22 21.55-79.53 51.34-204.77 61.97-260.5 6.28-32.91 9.15-50.29 17.1-103.5 1.48-9.93 4.77-38.92 5.95-52.5 6.73-77.36 4.45-134.96-7.46-188.63-2.16-9.73-3.52-14.89-8.05-30.37-3.93-13.45-13.98-37.66-19.71-47.5-21.18-36.34-45.94-59.6-78.97-74.16-14.14-6.23-17.8-7.36-40.34-12.36-2.75-.61-13.86-1.36-24.69-1.67-21.37-.61-32.44.67-55.31 6.38-64 16-124.46 65.05-186.74 151.5-11.02 15.3-12.06 16.81-24.38 35.68-6.67 10.2-12.64 18.71-13.26 18.92-.66.22-1.12-.85-1.12-2.63 0-7.98-6.56-40.36-11.17-55.16-18.24-58.47-48.54-98.5-91.88-121.36-40.4-21.32-96.3-24.24-145.24-7.58-10 3.4-35.65 15.4-43.16 20.2-30.2 19.24-44.33 30.53-68.54 54.68C742.8 360.07 694.71 431.8 644.55 532c-12.64 25.23-14.01 27.53-13.18 22 .3-1.92.79-6.2 1.1-9.5.3-3.3 1.45-14.75 2.56-25.45 9.33-90.2 10.9-197.25 3.94-267.82A783 783 0 0 0 636 224.5c-7.55-48.44-13.86-73.86-25.66-103.5-23.45-58.85-55.2-92.6-103.01-109.45-21.5-7.58-41.4-9.88-65.32-7.53'

type TabId = 'concierge' | 'ritual' | 'security'
type SkinTypeId = 'dry' | 'combination' | 'oily' | 'sensitive'
type GoalId = 'hydration' | 'glow' | 'night-repair'

type MarvelleMetadata = {
  skinType?: SkinTypeId
  goal?: GoalId
  wishlist?: string[]
}

const SKIN_OPTIONS: { id: SkinTypeId; pt: string; en: string }[] = [
  { id: 'dry', pt: 'Seca', en: 'Dry' },
  { id: 'combination', pt: 'Mista', en: 'Combination' },
  { id: 'oily', pt: 'Oleosa', en: 'Oily' },
  { id: 'sensitive', pt: 'Sensível', en: 'Sensitive' },
]

const GOAL_OPTIONS: { id: GoalId; pt: string; en: string; handles: string[] }[] = [
  {
    id: 'hydration',
    pt: 'Hidratação',
    en: 'Hydration',
    handles: ['velvet-cleansing-balm', 'hydra-veil-serum'],
  },
  {
    id: 'glow',
    pt: 'Luminosidade',
    en: 'Radiance',
    handles: ['hydra-veil-serum', 'eclat-eye-contour', 'luminous-skin-tint'],
  },
  {
    id: 'night-repair',
    pt: 'Reparação Noturna',
    en: 'Night Repair',
    handles: ['velvet-cleansing-balm', 'nuit-repair-cream'],
  },
]

const EMPTY_CUSTOMER_DATA: CustomerAccountData = {
  configured: false,
  orders: [],
  addresses: [],
}

function formatOrderDate(isoDate: string, isEn: boolean): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(isEn ? 'en-GB' : 'pt-PT', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

function formatFulfillmentStatus(status: string, isEn: boolean): {
  label: string
  highlighted: boolean
} {
  switch (status.toUpperCase()) {
    case 'FULFILLED':
      return { label: isEn ? 'Dispatched' : 'Enviada', highlighted: true }
    case 'PARTIALLY_FULFILLED':
      return { label: isEn ? 'Partially dispatched' : 'Envio parcial', highlighted: true }
    case 'IN_PROGRESS':
      return { label: isEn ? 'Preparing' : 'Em preparação', highlighted: false }
    case 'ON_HOLD':
      return { label: isEn ? 'On hold' : 'Em espera', highlighted: false }
    case 'SCHEDULED':
      return { label: isEn ? 'Scheduled' : 'Agendada', highlighted: false }
    case 'RESTOCKED':
      return { label: isEn ? 'Returned' : 'Devolvida', highlighted: false }
    default:
      return { label: isEn ? 'Confirmed' : 'Confirmada', highlighted: false }
  }
}

function formatFinancialStatus(status: string, isEn: boolean): string {
  switch (status.toUpperCase()) {
    case 'PAID':
      return isEn ? 'Paid' : 'Pago'
    case 'AUTHORIZED':
      return isEn ? 'Authorized' : 'Autorizado'
    case 'PARTIALLY_PAID':
      return isEn ? 'Partially paid' : 'Pago parcialmente'
    case 'PARTIALLY_REFUNDED':
      return isEn ? 'Partially refunded' : 'Reembolso parcial'
    case 'REFUNDED':
      return isEn ? 'Refunded' : 'Reembolsado'
    case 'VOIDED':
      return isEn ? 'Cancelled' : 'Cancelado'
    default:
      return isEn ? 'Pending' : 'Pendente'
  }
}

function firstAvailableVariant(product: Product) {
  return product.variants.find((variant) => variant.availableForSale) ?? product.variants[0]
}

export function AccountView({
  products = [],
  customerData = EMPTY_CUSTOMER_DATA,
}: {
  products?: Product[]
  customerData?: CustomerAccountData
}) {
  const { user, isLoaded } = useUser()
  const { signOut } = useClerk()
  const { cart, itemCount, freeShippingThreshold, openCart, addItem, addingVariantId } = useCart()
  const { locale, dict } = useLocale()
  const isEn = locale === 'en'

  const [activeTab, setActiveTab] = useState<TabId>('concierge')
  const [savingMeta, setSavingMeta] = useState(false)
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null)
  const [addingRitual, setAddingRitual] = useState(false)
  const mergedGuestRef = useRef(false)

  const metadata = (user?.unsafeMetadata ?? {}) as MarvelleMetadata
  const skinType: SkinTypeId = metadata.skinType ?? 'combination'
  const goal: GoalId = metadata.goal ?? 'hydration'
  const wishlistHandles: string[] = Array.isArray(metadata.wishlist)
    ? metadata.wishlist
    : []

  // Merge guest localStorage wishlist into Clerk account once after sign-in
  useEffect(() => {
    if (!user || mergedGuestRef.current || typeof window === 'undefined') return
    mergedGuestRef.current = true
    try {
      const raw = window.localStorage.getItem('marvelle_wishlist')
      const guestItems: string[] = raw ? JSON.parse(raw) : []
      if (!Array.isArray(guestItems) || guestItems.length === 0) return
      const currentMeta = (user.unsafeMetadata ?? {}) as MarvelleMetadata
      const existing = Array.isArray(currentMeta.wishlist)
        ? currentMeta.wishlist
        : []
      const merged = Array.from(new Set([...guestItems, ...existing]))
      window.localStorage.removeItem('marvelle_wishlist')
      if (merged.length !== existing.length) {
        void user.update({
          unsafeMetadata: { ...currentMeta, wishlist: merged },
        })
      }
    } catch {
      // Ignore malformed guest storage
    }
  }, [user])

  const productMap = useMemo(() => {
    const map = new Map<string, Product>()
    for (const product of products) map.set(product.handle, product)
    return map
  }, [products])

  const selectedGoalOption =
    GOAL_OPTIONS.find((item) => item.id === goal) ?? GOAL_OPTIONS[0]

  const recommendedProducts = useMemo(() => {
    const matched = selectedGoalOption.handles
      .map((handle) => productMap.get(handle))
      .filter((product): product is Product => Boolean(product))
    return matched.length > 0 ? matched : products.slice(0, 2)
  }, [selectedGoalOption, productMap, products])

  const wishlistProducts = useMemo(() => {
    return wishlistHandles
      .map((handle) => productMap.get(handle))
      .filter((product): product is Product => Boolean(product))
  }, [wishlistHandles, productMap])

  const updateMemberMetadata = async (patch: Partial<MarvelleMetadata>, feedback: string) => {
    if (!user) return
    setSavingMeta(true)
    try {
      const latestMeta = (user.unsafeMetadata ?? {}) as MarvelleMetadata
      await user.update({
        unsafeMetadata: {
          ...latestMeta,
          ...patch,
        },
      })
      setSavedFeedback(feedback)
      notifyDock({ kind: 'check', message: feedback })
      window.setTimeout(() => setSavedFeedback(null), 2200)
    } catch (error) {
      console.error('[account] failed to update metadata:', error)
    } finally {
      setSavingMeta(false)
    }
  }

  const toggleWishlist = (handle: string) => {
    const exists = wishlistHandles.includes(handle)
    const next = exists
      ? wishlistHandles.filter((item) => item !== handle)
      : [handle, ...wishlistHandles]
    void updateMemberMetadata(
      { wishlist: next },
      exists
        ? isEn
          ? 'Removed from saved'
          : 'Removido dos guardados'
        : isEn
          ? 'Saved to your selection'
          : 'Guardado na sua seleção',
    )
  }

  const handleAddRitual = async () => {
    if (recommendedProducts.length === 0 || addingRitual) return
    setAddingRitual(true)
    try {
      for (let i = 0; i < recommendedProducts.length; i += 1) {
        const variant = firstAvailableVariant(recommendedProducts[i])
        if (variant?.availableForSale) {
          await addItem(variant.id, 1, {
            openDrawer: i === recommendedProducts.length - 1,
          })
        }
      }
    } finally {
      setAddingRitual(false)
    }
  }

  if (!isLoaded) {
    return (
      <MarvelleLoader
        fullScreen
        size="lg"
        label={isEn ? 'Loading account' : 'A carregar conta'}
      />
    )
  }

  const displayName = user?.firstName || user?.fullName || (isEn ? 'Client' : 'Cliente')
  const initial = displayName.trim().charAt(0).toUpperCase() || 'M'
  const primaryEmail = user?.primaryEmailAddress?.emailAddress ?? ''
  const memberSince = user?.createdAt
    ? new Intl.DateTimeFormat(isEn ? 'en-GB' : 'pt-PT', {
        month: 'short',
        year: 'numeric',
      }).format(new Date(user.createdAt))
    : ''

  const subtotalAmount = Number(cart?.cost.subtotalAmount.amount ?? 0)
  const storeCurrency =
    products[0]?.priceRange.minVariantPrice.currencyCode || DEFAULT_CURRENCY
  const currencyCode =
    cart?.cost.subtotalAmount.currencyCode === storeCurrency
      ? cart.cost.subtotalAmount.currencyCode
      : storeCurrency
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotalAmount)
  const shippingProgress =
    freeShippingThreshold > 0
      ? Math.min(100, Math.round((subtotalAmount / freeShippingThreshold) * 100))
      : 100

  const skinLabel =
    SKIN_OPTIONS.find((item) => item.id === skinType)?.[isEn ? 'en' : 'pt'] ?? ''
  const goalLabel = selectedGoalOption[isEn ? 'en' : 'pt']

  return (
    <div className="min-h-[75svh] w-full overflow-x-clip bg-[#ffffff] pb-36 lg:pb-20">
      <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-6 px-4 pt-6 sm:px-6 lg:px-10 lg:pt-12">
        <Show when="signed-out">
          <div className="flex flex-col items-center gap-6 py-6 text-center">
            <div className="flex flex-col items-center gap-3">
              <p className="eyebrow flex items-center gap-2 text-muted-foreground">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ffb300]" />
                {dict.account.eyebrow}
              </p>
              <h1 className="text-balance text-4xl font-medium tracking-tight lg:text-5xl">
                {dict.account.heading}
              </h1>
              <p className="max-w-[52ch] text-pretty text-sm leading-relaxed text-muted-foreground lg:text-base">
                {isEn
                  ? 'Sign in to access your private Marvelle Atelier, personalised ritual and saved selection.'
                  : 'Inicie sessão para aceder ao seu Atelier Privado Marvelle, ritual personalizado e seleção guardada.'}
              </p>
            </div>

            <SignIn
              routing="path"
              path={withLocalePath('/account', locale)}
              signUpUrl="/sign-up"
              forceRedirectUrl={withLocalePath('/account', locale)}
            />

            <Link
              href={withLocalePath('/client-care#shipping-returns', locale)}
              className={buttonClasses({
                variant: 'outline',
                className: 'rounded-full px-6',
              })}
            >
              {dict.account.shippingReturns}
            </Link>
          </div>
        </Show>

        <Show when="signed-in">
          {/* 1. AMOLED Black 3D Member Card */}
          <section className="mv-no-select relative overflow-hidden rounded-[28px] border border-[#1f1f1f] bg-gradient-to-br from-[#141414] via-[#000000] to-[#0a0a0a] p-6 text-[#ffffff] shadow-[12px_14px_28px_rgba(0,0,0,0.26),-6px_-6px_16px_rgba(255,255,255,0.9),inset_0_1px_1px_rgba(255,255,255,0.16)] sm:p-7">
            <svg
              aria-hidden="true"
              viewBox="0 0 1618 1103"
              className="pointer-events-none absolute -bottom-6 -right-4 w-40 opacity-[0.07] sm:w-52"
            >
              <path d={MARK_PATH} fill="#ffffff" fillRule="evenodd" />
            </svg>

            <div className="relative z-10 flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#ffb300]/35 bg-[#ffb300]/12 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#ffb300]">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ffb300]" />
                {isEn ? 'Private Atelier · Member' : 'Atelier Privado · Membro'}
              </span>

              <div className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-[1.5px] border-[#ffb300] bg-[#141414] text-sm font-semibold text-[#ffffff] shadow-[0_4px_12px_rgba(0,0,0,0.6)]">
                {user?.imageUrl ? (
                  <Image
                    src={user.imageUrl}
                    alt={displayName}
                    fill
                    sizes="44px"
                    className="object-cover"
                  />
                ) : (
                  initial
                )}
              </div>
            </div>

            <div className="relative z-10 mt-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <h1 className="text-balance text-2xl font-medium tracking-tight text-[#ffffff] sm:text-3xl">
                  {isEn ? `Hello, ${displayName}` : `Olá, ${displayName}`}
                </h1>
                {primaryEmail && (
                  <p className="mt-1 break-all text-xs text-white/65 sm:text-sm">
                    {primaryEmail}
                  </p>
                )}
              </div>

              {memberSince && (
                <p className="mt-2 text-[10px] uppercase tracking-[0.12em] text-white/55 sm:mt-0">
                  {isEn ? 'Member since ' : 'Membro desde '}
                  <strong className="font-semibold text-[#ffffff]">{memberSince}</strong>
                </p>
              )}
            </div>

            {/* Live Free-Shipping Progress Bar (#FFB300) */}
            <div className="relative z-10 mt-5 border-t border-white/10 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] uppercase tracking-[0.1em]">
                <span className="min-w-0 text-white/70">
                  {isEn ? 'Complimentary shipping progress' : 'Envio gratuito no saco atual'}
                </span>
                <strong className="shrink-0 font-semibold tabular-nums text-[#ffb300]">
                  {remainingForFreeShipping === 0
                    ? isEn
                      ? 'Unlocked'
                      : 'Desbloqueado'
                    : isEn
                      ? `${formatMoney(moneyFromAmount(remainingForFreeShipping, currencyCode), locale)} away`
                      : `Faltam ${formatMoney(moneyFromAmount(remainingForFreeShipping, currencyCode), locale)}`}
                </strong>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#1a1a1a] shadow-[inset_0_2px_4px_rgba(0,0,0,0.95)]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#ffb300] to-[#ffd25a] shadow-[0_0_10px_rgba(255,179,0,0.45)] transition-all duration-500 ease-editorial"
                  style={{ width: `${Math.max(shippingProgress, subtotalAmount > 0 ? 8 : 0)}%` }}
                />
              </div>
            </div>
          </section>

          {/* 2. 3D Segmented Navigation Tabs */}
          <div
            role="tablist"
            aria-label={isEn ? 'Account sections' : 'Secções da conta'}
            className="mv-soft-inset mv-no-select grid grid-cols-3 gap-1.5 rounded-full p-1.5"
          >
            {(
              [
                { id: 'concierge', pt: 'Concierge', en: 'Concierge' },
                { id: 'ritual', pt: 'O Meu Ritual', en: 'My Ritual' },
                { id: 'security', pt: 'Conta', en: 'Account' },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'h-11 min-w-0 truncate rounded-full px-2 text-[10px] font-semibold uppercase tracking-[0.08em] transition-all duration-150 sm:text-[11px]',
                    active
                      ? 'mv-btn-3d-dark'
                      : 'text-foreground/65 hover:text-foreground',
                  )}
                >
                  {isEn ? tab.en : tab.pt}
                </button>
              )
            })}
          </div>

          {savedFeedback && (
            <div
              role="status"
              className="mx-auto inline-flex items-center gap-2 rounded-full bg-[#000000] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#ffffff] shadow-[0_8px_20px_rgba(0,0,0,0.2)]"
            >
              <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ffb300]" />
              {savedFeedback}
            </div>
          )}

          {/* ==================== TAB 1: CONCIERGE BENTO 3D ==================== */}
          {activeTab === 'concierge' && (
            <div className="grid gap-5 lg:grid-cols-12">
              {/* Left Column: Orders / White-Glove Fulfillment + Wishlist */}
              <div className="flex min-w-0 flex-col gap-5 lg:col-span-7">
                {/* Orders & Atelier Fulfillment Card */}
                <section className="mv-soft-card min-w-0 p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <span className="eyebrow flex items-center gap-2 text-muted-foreground">
                      <Package aria-hidden="true" className="size-3.5 text-[#ffb300]" />
                      {isEn ? 'Orders & Atelier' : 'Encomendas & Atelier'}
                    </span>
                    <span className="rounded-full bg-[#000000] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#ffb300]">
                      {customerData.orders.length > 0
                        ? `${customerData.orders.length} ${
                            customerData.orders.length === 1
                              ? isEn
                                ? 'order'
                                : 'encomenda'
                              : isEn
                                ? 'orders'
                                : 'encomendas'
                          }`
                        : isEn
                          ? '2–4 business days'
                          : '2–4 dias úteis'}
                    </span>
                  </div>

                  {customerData.orders.length > 0 ? (
                    <ul className="mt-4 flex flex-col gap-3.5">
                      {customerData.orders.map((order) => {
                        const fulfillment = formatFulfillmentStatus(order.fulfillmentStatus, isEn)
                        const financialLabel = formatFinancialStatus(order.financialStatus, isEn)
                        const formattedDate = formatOrderDate(order.createdAt, isEn)

                        return (
                          <li
                            key={order.id}
                            className="rounded-[20px] border border-black/[0.08] bg-[#ffffff] p-4 shadow-[4px_4px_10px_#d8d8d8,-4px_-4px_10px_#ffffff]"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <p className="text-sm font-semibold tracking-tight text-[#000000]">
                                  {order.name}
                                </p>
                                {formattedDate && (
                                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                                    {formattedDate}
                                  </p>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={cn(
                                    'rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em]',
                                    fulfillment.highlighted
                                      ? 'bg-[#000000] text-[#ffb300]'
                                      : 'bg-[#ffb300] text-[#000000]',
                                  )}
                                >
                                  {fulfillment.label}
                                </span>
                                <span className="rounded-full border border-[#000000]/15 bg-[#ffffff] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#000000]">
                                  {financialLabel}
                                </span>
                              </div>
                            </div>

                            {order.lineItems.length > 0 && (
                              <ul className="mt-3 space-y-1 border-t border-black/[0.06] pt-2.5 text-xs text-foreground">
                                {order.lineItems.map((item) => (
                                  <li
                                    key={`${order.id}-${item.title}-${item.variantTitle ?? ''}`}
                                    className="flex items-baseline justify-between gap-2"
                                  >
                                    <span className="truncate">
                                      <strong className="font-semibold tabular-nums">
                                        {item.quantity}×
                                      </strong>{' '}
                                      {item.title}
                                      {item.variantTitle ? (
                                        <span className="text-muted-foreground">
                                          {' '}
                                          · {item.variantTitle}
                                        </span>
                                      ) : null}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            )}

                            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06] pt-3">
                              <div>
                                <span className="block text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                                  {isEn ? 'Total' : 'Total'}
                                </span>
                                <span className="text-sm font-semibold tabular-nums text-[#000000]">
                                  {formatMoney(order.total, locale)}
                                </span>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                {order.trackingUrl && (
                                  <a
                                    href={order.trackingUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mv-btn-3d-dark mv-no-select inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[10px] font-semibold uppercase tracking-[0.08em]"
                                  >
                                    <Truck aria-hidden="true" className="size-3.5 text-[#ffb300]" />
                                    {isEn ? 'Track shipment' : 'Rastrear envio'}
                                  </a>
                                )}
                                {order.statusPageUrl && (
                                  <a
                                    href={order.statusPageUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mv-btn-3d-light mv-no-select inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[10px] font-semibold uppercase tracking-[0.08em]"
                                  >
                                    {isEn ? 'Order status' : 'Estado da encomenda'}
                                    <ExternalLink aria-hidden="true" className="size-3" />
                                  </a>
                                )}
                              </div>
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  ) : customerData.configured ? (
                    <>
                      <h2 className="mt-2 text-lg font-semibold tracking-tight text-foreground">
                        {isEn ? 'No orders yet' : 'Ainda não tem encomendas'}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {isEn
                          ? 'When you place an order with this email address, its status, items and tracking link will appear right here.'
                          : 'Assim que efetuar uma encomenda com este e-mail, o estado, os artigos e o link de rastreio ficarão disponíveis aqui.'}
                      </p>

                      <div className="mt-5 flex flex-wrap gap-2.5">
                        <Link
                          href={withLocalePath('/collection/all', locale)}
                          className={buttonClasses({ size: 'sm', className: 'mv-no-select px-5' })}
                        >
                          {isEn ? 'Explore collection' : 'Explorar loja'}
                        </Link>
                        <Link
                          href={withLocalePath('/client-care#shipping-returns', locale)}
                          className={buttonClasses({
                            variant: 'outline',
                            size: 'sm',
                            className: 'mv-no-select px-5',
                          })}
                        >
                          {dict.account.shippingReturns}
                        </Link>
                      </div>
                    </>
                  ) : (
                    <>
                      <h2 className="mt-2 text-lg font-semibold tracking-tight text-foreground">
                        {isEn
                          ? 'White-glove dispatch from Porto'
                          : 'Preparação dedicada no Atelier Porto'}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {isEn
                          ? 'Every order includes two complimentary samples and tracked EU delivery. Confirmation and tracking links are sent directly to your email.'
                          : 'Cada encomenda inclui duas amostras gratuitas e envio rastreado na UE. Os links de confirmação e rastreio são enviados diretamente para o seu e-mail.'}
                      </p>

                      <div className="mt-5 grid grid-cols-3 gap-2">
                        <div className="flex flex-col items-center gap-1.5 text-center">
                          <span className="flex size-7 items-center justify-center rounded-full bg-[#000000] text-[#ffffff]">
                            <Check aria-hidden="true" className="size-3.5" strokeWidth={2.4} />
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-foreground">
                            {isEn ? 'Confirmed' : 'Confirmada'}
                          </span>
                        </div>
                        <div className="flex flex-col items-center gap-1.5 text-center">
                          <span className="flex size-7 items-center justify-center rounded-full bg-[#ffb300] text-[11px] font-bold text-[#000000] shadow-[0_0_0_4px_rgba(255,179,0,0.22)]">
                            2
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-foreground">
                            {isEn ? 'Porto Studio' : 'Atelier Porto'}
                          </span>
                        </div>
                        <div className="flex flex-col items-center gap-1.5 text-center">
                          <span className="flex size-7 items-center justify-center rounded-full bg-black/10 text-foreground/60">
                            <Truck aria-hidden="true" className="size-3.5" />
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-foreground/70">
                            {isEn ? 'In Transit' : 'Em Trânsito'}
                          </span>
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-2.5">
                        <Link
                          href={withLocalePath('/collection/all', locale)}
                          className={buttonClasses({ size: 'sm', className: 'px-5' })}
                        >
                          {isEn ? 'Explore collection' : 'Explorar loja'}
                        </Link>
                        <Link
                          href={withLocalePath('/client-care#shipping-returns', locale)}
                          className={buttonClasses({
                            variant: 'outline',
                            size: 'sm',
                            className: 'px-5',
                          })}
                        >
                          {dict.account.shippingReturns}
                        </Link>
                      </div>
                    </>
                  )}
                </section>

                {/* Saved Shipping Addresses (Shopify Customer) */}
                {customerData.addresses.length > 0 && (
                  <section className="mv-soft-card p-5 sm:p-6">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="eyebrow flex items-center gap-2 text-muted-foreground">
                          <MapPin aria-hidden="true" className="size-3.5 text-[#ffb300]" />
                          {isEn ? 'Shipping Addresses' : 'Moradas de Envio'}
                        </span>
                        <h2 className="mt-1 text-lg font-semibold tracking-tight text-foreground">
                          {isEn ? 'Saved delivery details' : 'As suas moradas guardadas'}
                        </h2>
                      </div>
                      <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                        {customerData.addresses.length}
                      </span>
                    </div>

                    <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                      {customerData.addresses.map((address) => {
                        const lines =
                          address.formatted.length > 0
                            ? address.formatted
                            : [
                                address.address1,
                                address.address2,
                                [address.zip, address.city].filter(Boolean).join(' '),
                                address.country,
                              ].filter((line): line is string => Boolean(line))

                        return (
                          <li
                            key={address.id}
                            className="rounded-[20px] border border-black/[0.08] bg-[#ffffff] p-4 shadow-[4px_4px_10px_#d8d8d8,-4px_-4px_10px_#ffffff]"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#000000]">
                                {address.name ||
                                  (isEn ? 'Delivery address' : 'Morada de envio')}
                              </p>
                              {address.isDefault && (
                                <span className="shrink-0 rounded-full bg-[#000000] px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#ffb300]">
                                  {isEn ? 'Default' : 'Principal'}
                                </span>
                              )}
                            </div>

                            {lines.length > 0 && (
                              <div className="mt-2 space-y-0.5 text-xs leading-relaxed text-muted-foreground">
                                {lines.map((line) => (
                                  <p key={`${address.id}-${line}`}>{line}</p>
                                ))}
                              </div>
                            )}

                            {address.phone && (
                              <p className="mt-2 text-[11px] font-medium text-[#000000]/75">
                                {address.phone}
                              </p>
                            )}
                          </li>
                        )
                      })}
                    </ul>
                  </section>
                )}

                {/* Saved Selection (Wishlist) */}
                <section className="mv-soft-card p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="eyebrow flex items-center gap-2 text-muted-foreground">
                        <Heart aria-hidden="true" className="size-3.5 text-[#ffb300]" />
                        {isEn ? 'Saved Selection' : 'Seleção Guardada'}
                      </span>
                      <h2 className="mt-1 text-lg font-semibold tracking-tight text-foreground">
                        {isEn ? 'Your private wishlist' : 'Os seus favoritos Marvelle'}
                      </h2>
                    </div>
                    <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                      {wishlistProducts.length}
                    </span>
                  </div>

                  {wishlistProducts.length === 0 ? (
                    <div className="mt-4 rounded-[20px] bg-[#ffffff] p-5 text-center shadow-[inset_2px_2px_6px_rgba(0,0,0,0.06)]">
                      <p className="text-xs text-muted-foreground">
                        {isEn
                          ? 'Your saved list is currently empty.'
                          : 'Ainda não tem fórmulas guardadas na sua seleção.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab('ritual')}
                        className={buttonClasses({
                          variant: 'outline',
                          size: 'sm',
                          className: 'mt-3 px-5',
                        })}
                      >
                        {isEn ? 'Discover my ritual' : 'Descobrir o meu ritual'}
                      </button>
                    </div>
                  ) : (
                    <ul className="mt-4 flex flex-col gap-3">
                      {wishlistProducts.map((product) => {
                        const variant = firstAvailableVariant(product)
                        const isAdding = Boolean(variant && addingVariantId === variant.id)
                        return (
                          <li
                            key={product.id}
                            className="flex items-center gap-3 rounded-[20px] border border-black/[0.06] bg-[#ffffff] p-2.5 shadow-[4px_4px_10px_#d8d8d8,-4px_-4px_10px_#ffffff]"
                          >
                            <Link
                              href={withLocalePath(`/product/${product.handle}`, locale)}
                              className="relative size-14 shrink-0 overflow-hidden rounded-[14px] bg-surface"
                            >
                              {product.featuredImage && (
                                <Image
                                  src={product.featuredImage.url}
                                  alt={product.title}
                                  fill
                                  sizes="56px"
                                  className="object-cover"
                                />
                              )}
                            </Link>

                            <div className="min-w-0 flex-1">
                              <Link
                                href={withLocalePath(`/product/${product.handle}`, locale)}
                                className="block truncate text-xs font-semibold uppercase tracking-[0.06em] text-foreground hover:opacity-70"
                              >
                                {product.title}
                              </Link>
                              <p className="mt-0.5 text-[11px] text-muted-foreground">
                                {product.productType} ·{' '}
                                {formatMoney(product.priceRange.minVariantPrice, locale)}
                              </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-1.5">
                              <button
                                type="button"
                                disabled={!variant?.availableForSale || isAdding}
                                onClick={() => variant && void addItem(variant.id, 1, { openDrawer: true })}
                                className="mv-btn-3d-dark h-9 rounded-full px-3 text-[10px] font-semibold uppercase tracking-[0.08em] disabled:opacity-45"
                              >
                                {isAdding ? '...' : isEn ? '+ Bag' : '+ Saco'}
                              </button>
                              <button
                                type="button"
                                disabled={savingMeta}
                                onClick={() => toggleWishlist(product.handle)}
                                aria-label={
                                  isEn ? `Remove ${product.title}` : `Remover ${product.title}`
                                }
                                className="mv-btn-3d-light flex size-9 items-center justify-center rounded-full"
                              >
                                <Heart
                                  aria-hidden="true"
                                  className="size-3.5 fill-[#ffb300] text-[#ffb300]"
                                />
                              </button>
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </section>
              </div>

              {/* Right Column: Bento Quick Tiles */}
              <div className="flex min-w-0 flex-col gap-5 lg:col-span-5">
                <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
                  {/* Live Bag Card */}
                  <div className="mv-soft-card flex min-w-0 flex-col justify-between gap-4 p-4 sm:p-5">
                    <div className="min-w-0">
                      <span className="eyebrow flex items-center gap-1.5 text-muted-foreground">
                        <ShoppingBag aria-hidden="true" className="size-3.5 shrink-0 text-[#ffb300]" />
                        {isEn ? 'Bag' : 'Saco'}
                      </span>
                      <p className="mt-2 truncate text-lg font-semibold tracking-tight text-foreground">
                        {itemCount} {itemCount === 1 ? (isEn ? 'item' : 'artigo') : isEn ? 'items' : 'artigos'}
                      </p>
                      <p className="truncate text-xs tabular-nums text-muted-foreground">
                        {formatMoney(moneyFromAmount(subtotalAmount, currencyCode), locale)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={openCart}
                      className="mv-btn-3d-dark h-11 w-full rounded-full px-2 text-[10px] font-semibold uppercase tracking-[0.08em]"
                    >
                      {isEn ? 'Open Bag' : 'Ver Saco'}
                    </button>
                  </div>

                  {/* Skin Profile Snapshot */}
                  <div className="mv-soft-card flex min-w-0 flex-col justify-between gap-4 p-4 sm:p-5">
                    <div className="min-w-0">
                      <span className="eyebrow flex items-center gap-1.5 text-muted-foreground">
                        <Sparkles aria-hidden="true" className="size-3.5 shrink-0 text-[#ffb300]" />
                        {isEn ? 'Profile' : 'Perfil'}
                      </span>
                      <p className="mt-2 truncate text-sm font-semibold leading-snug text-foreground">
                        {isEn ? `${skinLabel} Skin` : `Pele ${skinLabel}`}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">{goalLabel}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('ritual')}
                      className="mv-btn-3d-light h-11 w-full rounded-full px-2 text-[10px] font-semibold uppercase tracking-[0.08em]"
                    >
                      {isEn ? 'Edit Ritual' : 'Editar Ritual'}
                    </button>
                  </div>
                </div>

                {/* Concierge & Preferences Card */}
                <section className="mv-soft-card flex min-w-0 flex-col gap-4 p-5 sm:p-6">
                  <span className="eyebrow flex items-center gap-2 text-muted-foreground">
                    <ShieldCheck aria-hidden="true" className="size-3.5 text-[#ffb300]" />
                    {isEn ? 'Porto Concierge' : 'Concierge Porto'}
                  </span>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {isEn
                      ? 'Need tailored advice on formulas, shades or an existing order? Our Porto studio replies within one business day.'
                      : 'Precisa de aconselhamento sobre fórmulas, tons ou uma encomenda? O nosso estúdio no Porto responde num dia útil.'}
                  </p>

                  <div className="border-t border-black/10 pt-3">
                    <LanguageSwitcher variant="mobile" />
                  </div>

                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <Link
                      href={withLocalePath('/client-care', locale)}
                      className={buttonClasses({
                        variant: 'outline',
                        size: 'sm',
                        className: 'flex-1 px-4',
                      })}
                    >
                      {isEn ? 'Client Care' : 'Apoio ao Cliente'}
                    </Link>
                    <button
                      type="button"
                      onClick={() => setActiveTab('security')}
                      className={buttonClasses({
                        size: 'sm',
                        className: 'flex-1 px-4',
                      })}
                    >
                      {isEn ? 'Manage Account' : 'Gerir Conta'}
                    </button>
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* ==================== TAB 2: O MEU RITUAL ==================== */}
          {activeTab === 'ritual' && (
            <div className="grid gap-5 lg:grid-cols-12">
              <section className="mv-soft-card flex min-w-0 flex-col gap-5 p-5 sm:p-6 lg:col-span-6">
                <div>
                  <span className="eyebrow flex items-center gap-2 text-muted-foreground">
                    <Sparkles aria-hidden="true" className="size-3.5 text-[#ffb300]" />
                    {isEn ? 'Personalised Profile' : 'O Meu Perfil de Pele'}
                  </span>
                  <h2 className="mt-1 text-xl font-semibold tracking-tight text-foreground">
                    {isEn ? 'Tailor your Marvelle ritual' : 'Personalize o seu ritual diário'}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {isEn
                      ? 'Your choices are saved directly to your Marvelle account.'
                      : 'As suas escolhas ficam guardadas automaticamente na sua conta Marvelle.'}
                  </p>
                </div>

                <div>
                  <p className="eyebrow text-muted-foreground">
                    {isEn ? 'Skin Type' : 'Tipo de Pele'}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {SKIN_OPTIONS.map((option) => {
                      const active = skinType === option.id
                      return (
                        <button
                          key={option.id}
                          type="button"
                          disabled={savingMeta}
                          aria-pressed={active}
                          onClick={() =>
                            void updateMemberMetadata(
                              { skinType: option.id },
                              isEn
                                ? `Saved: ${option.en} skin`
                                : `Guardado: Pele ${option.pt}`,
                            )
                          }
                          className={cn(
                            'h-10 rounded-full px-4 text-[11px] font-semibold uppercase tracking-[0.08em]',
                            active ? 'mv-btn-3d-dark' : 'mv-btn-3d-light',
                          )}
                        >
                          {isEn ? option.en : option.pt}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <p className="eyebrow text-muted-foreground">
                    {isEn ? 'Primary Focus' : 'Objetivo Principal'}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {GOAL_OPTIONS.map((option) => {
                      const active = goal === option.id
                      return (
                        <button
                          key={option.id}
                          type="button"
                          disabled={savingMeta}
                          aria-pressed={active}
                          onClick={() =>
                            void updateMemberMetadata(
                              { goal: option.id },
                              isEn ? `Focus: ${option.en}` : `Objetivo: ${option.pt}`,
                            )
                          }
                          className={cn(
                            'h-10 rounded-full px-4 text-[11px] font-semibold uppercase tracking-[0.08em]',
                            active ? 'mv-btn-3d-dark' : 'mv-btn-3d-light',
                          )}
                        >
                          {isEn ? option.en : option.pt}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </section>

              <section className="mv-soft-card flex min-w-0 flex-col justify-between gap-5 p-5 sm:p-6 lg:col-span-6">
                <div>
                  <span className="eyebrow flex items-center gap-2 text-muted-foreground">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ffb300]" />
                    {isEn ? 'Recommended For You' : 'O Seu Ritual Recomendado'}
                  </span>
                  <h2 className="mt-1 text-xl font-semibold tracking-tight text-foreground">
                    {isEn
                      ? `${goalLabel} Ritual (${skinLabel})`
                      : `Ritual de ${goalLabel} (Pele ${skinLabel})`}
                  </h2>

                  <ul className="mt-4 flex flex-col gap-3">
                    {recommendedProducts.map((product, index) => {
                      const isSaved = wishlistHandles.includes(product.handle)
                      return (
                        <li
                          key={product.id}
                          className="flex items-center gap-3 rounded-[20px] border border-black/[0.06] bg-[#ffffff] p-2.5 shadow-[4px_4px_10px_#d8d8d8,-4px_-4px_10px_#ffffff]"
                        >
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-[#000000] text-[11px] font-bold text-[#ffb300]">
                            0{index + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <Link
                              href={withLocalePath(`/product/${product.handle}`, locale)}
                              className="block truncate text-xs font-semibold uppercase tracking-[0.06em] text-foreground hover:opacity-70"
                            >
                              {product.title}
                            </Link>
                            <p className="text-[11px] text-muted-foreground">
                              {product.productType} ·{' '}
                              {formatMoney(product.priceRange.minVariantPrice, locale)}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={savingMeta}
                            onClick={() => toggleWishlist(product.handle)}
                            aria-label={
                              isSaved
                                ? isEn
                                  ? 'Remove from saved'
                                  : 'Remover dos guardados'
                                : isEn
                                  ? 'Save formula'
                                  : 'Guardar fórmula'
                            }
                            className="mv-btn-3d-light flex size-9 shrink-0 items-center justify-center rounded-full"
                          >
                            <Heart
                              aria-hidden="true"
                              className={cn(
                                'size-3.5',
                                isSaved
                                  ? 'fill-[#ffb300] text-[#ffb300]'
                                  : 'text-foreground/60',
                              )}
                            />
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={addingRitual || recommendedProducts.length === 0}
                  onClick={() => void handleAddRitual()}
                  className={buttonClasses({ className: 'w-full' })}
                >
                  {addingRitual
                    ? isEn
                      ? 'Adding ritual...'
                      : 'A adicionar ritual...'
                    : isEn
                      ? 'Add Complete Ritual to Bag'
                      : 'Adicionar Ritual ao Saco'}
                </button>
              </section>
            </div>
          )}

          {/* ==================== TAB 3: CONTA & SEGURANÇA (CLERK) ==================== */}
          {activeTab === 'security' && (
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="eyebrow text-muted-foreground">
                    {isEn ? 'Profile & Security' : 'Perfil & Segurança'}
                  </p>
                  <h2 className="mt-1 text-lg font-semibold tracking-tight text-foreground">
                    {isEn ? 'Account settings' : 'Definições da sua conta'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => void signOut({ redirectUrl: withLocalePath('/', locale) })}
                  className={buttonClasses({
                    variant: 'outline',
                    size: 'sm',
                    className: 'px-5',
                  })}
                >
                  <LogOut aria-hidden="true" className="size-3.5" />
                  {isEn ? 'Sign out' : 'Terminar sessão'}
                </button>
              </div>

              <div className="flex w-full justify-center overflow-x-clip">
                <UserProfile
                  routing="path"
                  path={withLocalePath('/account', locale)}
                  appearance={{
                    elements: {
                      rootBox: 'w-full max-w-full',
                    },
                  }}
                />
              </div>
            </div>
          )}
        </Show>
      </div>
    </div>
  )
}
