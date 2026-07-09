'use client';

// Wishlist page — client component. Reuses the same ProductGrid/ProductCard
// as the rest of the storefront (the wishlist heart on each card removes it).
import Link from 'next/link';
import { Loader2, Heart } from 'lucide-react';
import { useWishlist } from '@/features/wishlist/hooks';
import { ProductGrid } from '@/components/storefront/ProductGrid';

export default function AccountWishlistPage() {
  const { data: wishlist, isLoading } = useWishlist();

  return (
    <div>
      <h1 className="mb-6 font-serif text-2xl">Your Wishlist</h1>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="animate-spin text-muted-foreground" />
        </div>
      ) : !wishlist || wishlist.products.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center text-muted-foreground">
          <Heart size={32} />
          <p>Nothing saved yet.</p>
          <Link href="/category/all" className="text-sm font-medium text-accent underline">
            Discover Fragrances
          </Link>
        </div>
      ) : (
        <ProductGrid products={wishlist.products} />
      )}
    </div>
  );
}
