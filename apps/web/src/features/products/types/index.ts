// Product feature TypeScript types/interfaces — mirror the public
// /storefront/* response shapes (catalog.service.ts on the API).
export interface RefSummary {
  _id: string;
  name: string;
  slug: string;
}

export interface ProductSummary {
  _id: string;
  name: string;
  slug: string;
  images: string[];
  minPrice: number;
  maxPrice: number;
  brand: RefSummary;
  category: RefSummary;
}

export interface ProductVariant {
  _id: string;
  sku: string;
  size: string;
  price: number;
  compareAtPrice?: number;
  status: 'active' | 'inactive';
}

export interface ProductReview {
  _id: string;
  rating: number;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
  user?: { name: string };
}

export type RelatedProduct = ProductSummary;

export interface ProductDetail {
  _id: string;
  name: string;
  slug: string;
  description: string;
  images: string[];
  brand: RefSummary;
  category: RefSummary;
  variants: ProductVariant[];
  reviews: ProductReview[];
  ratingAverage: number;
  ratingCount: number;
  relatedProducts: RelatedProduct[];
}

export interface ProductsQuery {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: 'newest' | 'price-asc' | 'price-desc' | 'name-asc';
}

export interface CategoryNode {
  id: string;
  name: string;
  slug: string;
  children: CategoryNode[];
}

export interface Brand {
  _id: string;
  name: string;
  slug: string;
}

export interface HomepageData {
  banners: { _id: string; title: string; imageUrl: string; linkUrl?: string }[];
  sliders: { _id: string; title: string; imageUrl: string; order: number }[];
  featuredProducts: ProductSummary[];
  categories: { _id: string; name: string; slug: string }[];
}
