// Wishlist feature types.
import type { ProductSummary } from '@/features/products/types';

export type WishlistProduct = ProductSummary;

export interface Wishlist {
  productIds: string[];
  products: WishlistProduct[];
}
