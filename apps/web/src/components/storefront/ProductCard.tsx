// Storefront product card — used on the homepage, listing grids, related
// products, and search results. Server-renderable except for the wishlist
// heart button, which is isolated in its own client island so the card
// itself never needs to be a client component.
import Image from 'next/image';
import Link from 'next/link';
import { formatCurrency } from '@/lib/utils';
import { WishlistButton } from './WishlistButton';
import type { ProductSummary } from '@/features/products/types';

interface ProductCardProps {
  product: ProductSummary;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const image = product.images?.[0];
  const hasRange = product.minPrice !== product.maxPrice;

  return (
    <div className="group relative">
      <Link href={`/products/${product.slug}`} className="block" aria-label={product.name}>
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-md bg-secondary">
          {image ? (
            <Image
              src={image}
              alt={product.name}
              fill
              priority={priority}
              sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 45vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
              No image
            </div>
          )}
        </div>
        <div className="mt-3 space-y-1">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">{product.brand?.name}</p>
          <h3 className="font-serif text-base leading-snug text-foreground">{product.name}</h3>
          <p className="text-sm text-foreground">
            {hasRange && 'From '}
            {formatCurrency(product.minPrice)}
          </p>
        </div>
      </Link>
      <div className="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
        <WishlistButton productId={product._id} />
      </div>
    </div>
  );
}
