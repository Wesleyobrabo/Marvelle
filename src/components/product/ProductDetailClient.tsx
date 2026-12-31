'use client'

import { useMemo, useState } from 'react'
import { ProductGallery } from '@/components/product/ProductGallery'
import { ProductPurchasePanel } from '@/components/product/ProductPurchasePanel'
import type { Product } from '@/lib/shopify/types'

export function ProductDetailClient({
  product,
  freeShippingThreshold,
  backHref,
}: {
  product: Product
  freeShippingThreshold: number
  backHref: string
}) {
  const initialVariant =
    product.variants.find((variant) => variant.availableForSale) ?? product.variants[0]

  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    () => initialVariant?.id ?? null,
  )

  const selectedVariant = useMemo(
    () =>
      product.variants.find((variant) => variant.id === selectedVariantId) ??
      initialVariant,
    [product.variants, selectedVariantId, initialVariant],
  )

  const activeImageUrl = selectedVariant?.image?.url ?? null

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-10 xl:gap-14">
      <div className="lg:col-span-7">
        <ProductGallery
          images={product.images}
          title={product.title}
          activeImageUrl={activeImageUrl}
        />
      </div>
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-[92px]">
          <ProductPurchasePanel
            product={product}
            freeShippingThreshold={freeShippingThreshold}
            backHref={backHref}
            selectedVariantId={selectedVariantId}
            onVariantChange={setSelectedVariantId}
          />
        </div>
      </div>
    </div>
  )
}
