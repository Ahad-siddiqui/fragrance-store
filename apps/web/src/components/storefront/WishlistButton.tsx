'use client';

// Isolated client island so ProductCard/ProductGallery can stay server
// components. Silently no-ops (redirects intent to login) for guests, since
// the API has no guest wishlist concept.
import { Heart } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { useWishlist, useToggleWishlist } from '@/features/wishlist/hooks';
import { toast } from '@/lib/toast';
import { cn } from '@/lib/utils';

interface WishlistButtonProps {
  productId: string;
  className?: string;
}

export function WishlistButton({ productId, className }: WishlistButtonProps) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const { data: wishlist } = useWishlist();
  const { add, remove } = useToggleWishlist();

  const isSaved = !!wishlist?.productIds.includes(productId);
  const isPending = add.isPending || remove.isPending;

  function handleClick(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();

    if (!user) {
      router.push('/login');
      return;
    }

    if (isSaved) {
      remove.mutate(productId);
    } else {
      add.mutate(productId, { onSuccess: () => toast.success('Saved to wishlist') });
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      aria-pressed={isSaved}
      aria-label={isSaved ? 'Remove from wishlist' : 'Add to wishlist'}
      className={cn(
        'flex h-9 w-9 items-center justify-center rounded-full bg-background/90 shadow-sm backdrop-blur transition hover:bg-background disabled:opacity-60',
        className,
      )}
    >
      <Heart size={16} className={cn(isSaved ? 'fill-accent text-accent' : 'text-foreground')} />
    </button>
  );
}
