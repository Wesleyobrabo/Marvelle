import { getProductReviews } from '@/lib/judgeme/client'
import { ProductReviews } from './ProductReviews'

export async function ProductReviewsSection({
  productId,
  productHandle,
  productTitle,
}: {
  productId: string
  productHandle: string
  productTitle: string
}) {
  const reviewsSummary = await getProductReviews({
    productId,
    handle: productHandle,
  })

  return (
    <ProductReviews
      productId={productId}
      productHandle={productHandle}
      productTitle={productTitle}
      initialSummary={reviewsSummary}
    />
  )
}

export function ProductReviewsSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="mx-auto mt-16 w-full max-w-[1600px] border-t border-black/[0.08] px-4 pt-12 sm:px-6 lg:mt-24 lg:px-10 lg:pt-16"
    >
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="mv-soft-card h-[280px] animate-pulse p-6 lg:col-span-4" />
        <div className="mv-soft-card h-[220px] animate-pulse p-6 lg:col-span-8" />
      </div>
    </section>
  )
}
