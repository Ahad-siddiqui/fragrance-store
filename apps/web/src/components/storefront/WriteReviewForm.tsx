'use client';

// Review submission form — the API only accepts reviews for a delivered
// order containing this product (see reviews.service.ts), so a purchase
// mismatch surfaces as a friendly toast rather than a hard error state here.
import { useState } from 'react';
import Link from 'next/link';
import { Star } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { useCreateReview } from '@/features/reviews/hooks';
import { toast } from '@/lib/toast';
import { cn } from '@/lib/utils';
import { getApiError } from '@/lib/api-error';

export function WriteReviewForm({ productId, productSlug }: { productId: string; productSlug: string }) {
  const user = useAuthStore((state) => state.user);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const createReview = useCreateReview(productSlug);

  if (!user) {
    return (
      <p className="text-sm text-muted-foreground">
        <Link href="/login" className="text-accent underline">
          Sign in
        </Link>{' '}
        to write a review.
      </p>
    );
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (rating === 0) {
      toast.error('Please select a star rating.');
      return;
    }
    createReview.mutate(
      { productId, rating, comment },
      {
        onSuccess: () => {
          toast.success('Thanks — your review is pending moderation.');
          setRating(0);
          setComment('');
        },
        onError: (error) => toast.error(getApiError(error).message),
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-md border border-border p-4">
      <p className="text-sm font-medium">Write a review</p>
      <div className="flex gap-1" onMouseLeave={() => setHoverRating(0)}>
        {Array.from({ length: 5 }).map((_, index) => {
          const value = index + 1;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              onMouseEnter={() => setHoverRating(value)}
              aria-label={`${value} star${value > 1 ? 's' : ''}`}
            >
              <Star size={22} className={cn(value <= (hoverRating || rating) ? 'fill-accent text-accent' : 'text-border')} />
            </button>
          );
        })}
      </div>
      <textarea
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        rows={3}
        maxLength={2000}
        placeholder="Share your experience with this fragrance…"
        className="w-full rounded-md border border-border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-accent"
      />
      <button
        type="submit"
        disabled={createReview.isPending}
        className="h-10 rounded-md bg-primary px-6 text-sm font-medium uppercase tracking-wide text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
      >
        {createReview.isPending ? 'Submitting…' : 'Submit Review'}
      </button>
    </form>
  );
}
