'use client';

// Size/variant selection + quantity + add-to-cart — isolated as a client
// island so the rest of the PDP (description, gallery, reviews) can stay
// server-rendered.
import { useMemo, useState } from 'react';
import { formatCurrency, cn } from '@/lib/utils';
import { QuantityStepper } from './QuantityStepper';
import { AddToCartButton } from './AddToCartButton';
import { WishlistButton } from './WishlistButton';
import type { ProductVariant } from '@/features/products/types';

export function ProductPurchasePanel({ productId, variants }: { productId: string; variants: ProductVariant[] }) {
  const activeVariants = useMemo(() => variants.filter((v) => v.status === 'active'), [variants]);
  const [selectedId, setSelectedId] = useState(activeVariants[0]?._id);
  const [quantity, setQuantity] = useState(1);

  const selected = activeVariants.find((v) => v._id === selectedId);

  if (activeVariants.length === 0) {
    return <p className="text-sm text-muted-foreground">This fragrance is currently unavailable.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-baseline gap-3">
        {selected && (
          <>
            <span className="text-2xl font-medium">{formatCurrency(selected.price)}</span>
            {selected.compareAtPrice && selected.compareAtPrice > selected.price && (
              <span className="text-muted-foreground line-through">{formatCurrency(selected.compareAtPrice)}</span>
            )}
          </>
        )}
      </div>

      <div>
        <p className="mb-2 text-sm font-medium uppercase tracking-wide">Size</p>
        <div className="flex flex-wrap gap-2">
          {activeVariants.map((variant) => (
            <button
              key={variant._id}
              type="button"
              onClick={() => setSelectedId(variant._id)}
              className={cn(
                'rounded-md border px-4 py-2 text-sm transition',
                variant._id === selectedId ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:border-primary',
              )}
            >
              {variant.size}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <QuantityStepper value={quantity} onChange={setQuantity} />
        {selected && <AddToCartButton variantId={selected._id} quantity={quantity} className="flex-1" />}
        <WishlistButton productId={productId} className="static h-12 w-12 border border-border bg-transparent" />
      </div>
    </div>
  );
}
