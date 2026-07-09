// Cart feature types — mirrors cart.service.ts's `toView()` shape on the API.
export interface CartLine {
  variantId: string;
  sku: string;
  size: string;
  price: number;
  compareAtPrice?: number;
  quantity: number;
  product: { id: string; name: string; slug: string; image?: string } | null;
  lineTotal: number;
  inStock: boolean;
}

export interface Cart {
  id: string;
  items: CartLine[];
  subtotal: number;
  itemCount: number;
}
