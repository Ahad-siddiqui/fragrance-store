'use client';

// Slide-in cart drawer, mounted once in MainLayout. Opens automatically
// after AddToCartButton succeeds; also reachable via the Navbar cart icon.
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import { X, ShoppingBag, Loader2 } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCartUiStore } from '@/store/cart-ui.store';
import { useCart, useUpdateCartItem, useRemoveCartItem } from '@/features/cart/hooks';
import { QuantityStepper } from './QuantityStepper';
import { formatCurrency } from '@/lib/utils';

export function CartDrawer() {
  const isOpen = useCartUiStore((state) => state.isOpen);
  const close = useCartUiStore((state) => state.close);
  const { data: cart, isLoading } = useCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();

  useEffect(() => {
    if (!isOpen) return undefined;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, close]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50"
            onClick={close}
            aria-hidden="true"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-background shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-border px-6 py-5">
              <h2 className="font-serif text-lg">Your Bag {cart && cart.itemCount > 0 && `(${cart.itemCount})`}</h2>
              <button type="button" onClick={close} aria-label="Close bag" className="rounded-md p-1 hover:bg-muted">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {isLoading ? (
                <div className="flex h-full items-center justify-center">
                  <Loader2 className="animate-spin text-muted-foreground" />
                </div>
              ) : !cart || cart.items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-muted-foreground">
                  <ShoppingBag size={32} />
                  <p>Your bag is empty.</p>
                  <Link href="/category/all" onClick={close} className="text-sm font-medium text-accent underline">
                    Continue shopping
                  </Link>
                </div>
              ) : (
                <ul className="space-y-6">
                  {cart.items.map((item) => (
                    <li key={item.variantId} className="flex gap-4">
                      <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-md bg-secondary">
                        {item.product?.image && (
                          <Image src={item.product.image} alt={item.product.name} fill className="object-cover" sizes="80px" />
                        )}
                      </div>
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <p className="text-sm font-medium">{item.product?.name}</p>
                          <p className="text-xs text-muted-foreground">{item.size}</p>
                          {!item.inStock && <p className="text-xs text-red-600">Limited stock</p>}
                        </div>
                        <div className="flex items-center justify-between">
                          <QuantityStepper
                            value={item.quantity}
                            onChange={(quantity) => updateItem.mutate({ variantId: item.variantId, quantity })}
                            disabled={updateItem.isPending}
                          />
                          <span className="text-sm font-medium">{formatCurrency(item.lineTotal)}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem.mutate(item.variantId)}
                        aria-label={`Remove ${item.product?.name}`}
                        className="self-start text-muted-foreground hover:text-foreground"
                      >
                        <X size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {cart && cart.items.length > 0 && (
              <div className="border-t border-border px-6 py-5">
                <div className="mb-4 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">{formatCurrency(cart.subtotal)}</span>
                </div>
                <Link
                  href="/checkout"
                  onClick={close}
                  className="flex h-12 w-full items-center justify-center rounded-md bg-primary text-sm font-medium uppercase tracking-wide text-primary-foreground transition hover:opacity-90"
                >
                  Checkout
                </Link>
                <p className="mt-2 text-center text-xs text-muted-foreground">Shipping and taxes calculated at checkout.</p>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
