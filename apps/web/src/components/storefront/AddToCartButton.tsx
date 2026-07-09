'use client';

// Adds a specific variant to the cart and opens the cart drawer for
// immediate feedback — used on the PDP (with a real variant/quantity picker
// wrapped around it) and on quick-add contexts.
import { useAddToCart } from '@/features/cart/hooks';
import { useCartUiStore } from '@/store/cart-ui.store';
import { toast } from '@/lib/toast';
import { cn } from '@/lib/utils';

interface AddToCartButtonProps {
  variantId: string;
  quantity?: number;
  disabled?: boolean;
  className?: string;
  label?: string;
}

export function AddToCartButton({ variantId, quantity = 1, disabled, className, label }: AddToCartButtonProps) {
  const addToCart = useAddToCart();
  const openCart = useCartUiStore((state) => state.open);

  function handleClick() {
    addToCart.mutate(
      { variantId, quantity },
      {
        onSuccess: () => openCart(),
        onError: () => toast.error('Could not add this item to your cart. Please try again.'),
      },
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || addToCart.isPending}
      className={cn(
        'inline-flex h-12 items-center justify-center rounded-md bg-primary px-8 text-sm font-medium uppercase tracking-wide text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
    >
      {addToCart.isPending ? 'Adding…' : (label ?? 'Add to Bag')}
    </button>
  );
}
