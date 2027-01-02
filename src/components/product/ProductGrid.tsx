import type { Product } from '@/lib/shopify/types'
import { cn } from '@/lib/utils'
import { ProductCard } from './ProductCard'

export function ProductGrid({
  products,
  className,
  priorityCount = 0,
}: {
  products: Product[]
  className?: string
  priorityCount?: number
}) {
  return (
    <ul
      className={cn(
        'grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-6 sm:gap-y-9 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-10',
        className,
      )}
    >
      {products.map((product, index) => (
        <li key={product.id} className="h-full">
          <ProductCard product={product} priority={index < priorityCount} />
        </li>
      ))}
    </ul>
  )
}
