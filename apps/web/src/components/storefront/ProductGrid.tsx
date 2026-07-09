// Pure, server-renderable product grid — used by the homepage, category
// listing, search results, and "related products" sections.
import { ProductCard } from './ProductCard';
import type { ProductSummary } from '@/features/products/types';

interface ProductGridProps {
  products: ProductSummary[];
  emptyMessage?: string;
}

export function ProductGrid({ products, emptyMessage = 'No products found.' }: ProductGridProps) {
  if (products.length === 0) {
    return <p className="py-16 text-center text-muted-foreground">{emptyMessage}</p>;
  }

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product, index) => (
        <ProductCard key={product._id} product={product} priority={index < 4} />
      ))}
    </div>
  );
}
