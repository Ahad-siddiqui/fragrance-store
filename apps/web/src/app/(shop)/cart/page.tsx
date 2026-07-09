'use client';

// Full cart page — a more deliberate review step than the quick-glance
// CartDrawer, and the entry point into checkout. Client component: cart is
// pure server state owned by TanStack Query (see features/cart/hooks), no
// SEO value to server-rendering a per-user cart.
import Image from 'next/image';
import Link from 'next/link';
import { Loader2, ShoppingBag, X } from 'lucide-react';
import { useCart, useUpdateCartItem, useRemoveCartItem } from '@/features/cart/hooks';
import { QuantityStepper } from '@/components/storefront/QuantityStepper';
import { formatCurrency } from '@/lib/utils';

export default function CartPage() {
  const { data: cart, isLoading } = useCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();

  const hasOutOfStock = cart?.items.some((item) => !item.inStock) ?? false;

  return (
    <div className="container py-10">
      <h1 className="mb-8 font-serif text-3xl">Your Bag</h1>

      {isLoading ? (
        <div className="flex justify-center py-24">
          <Loader2 className="animate-spin text-muted-foreground" />
        </div>
      ) : !cart || cart.items.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-24 text-center text-muted-foreground">
          <ShoppingBag size={40} />
          <p>Your bag is empty.</p>
          <Link
            href="/category/all"
            className="inline-flex h-11 items-center rounded-md bg-primary px-6 text-sm font-medium uppercase tracking-wide text-primary-foreground hover:opacity-90"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
          <ul className="divide-y divide-border">
            {cart.items.map((item) => (
              <li key={item.variantId} className="flex gap-4 py-6">
                <div className="relative h-32 w-24 shrink-0 overflow-hidden rounded-md bg-secondary">
                  {item.product?.image && (
                    <Image src={item.product.image} alt={item.product.name} fill sizes="96px" className="object-cover" />
                  )}
                </div>
                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link href={`/products/${item.product?.slug}`} className="font-serif text-lg hover:text-accent">
                        {item.product?.name}
                      </Link>
                      <p className="text-sm text-muted-foreground">{item.size}</p>
                      {!item.inStock && <p className="mt-1 text-sm text-red-600">Only limited stock remaining</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem.mutate(item.variantId)}
                      aria-label="Remove item"
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X size={18} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <QuantityStepper
                      value={item.quantity}
                      onChange={(quantity) => updateItem.mutate({ variantId: item.variantId, quantity })}
                    />
                    <span className="font-medium">{formatCurrency(item.lineTotal)}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside className="h-fit rounded-md border border-border p-6">
            <h2 className="mb-4 font-serif text-xl">Order Summary</h2>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatCurrency(cart.subtotal)}</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">Shipping and taxes calculated at checkout.</p>

            {hasOutOfStock && (
              <p className="mt-4 text-sm text-red-600">
                Some items have limited stock — quantities may be adjusted at checkout.
              </p>
            )}

            <Link
              href="/checkout"
              className="mt-6 flex h-12 items-center justify-center rounded-md bg-primary text-sm font-medium uppercase tracking-wide text-primary-foreground transition hover:opacity-90"
            >
              Proceed to Checkout
            </Link>
            <Link href="/category/all" className="mt-3 block text-center text-sm text-muted-foreground underline">
              Continue Shopping
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
