// Pure/server-renderable list of approved reviews for a product.
import { RatingStars } from './RatingStars';
import { formatDate } from '@/lib/utils';
import type { ProductReview } from '@/features/products/types';

export function ReviewsList({ reviews }: { reviews: ProductReview[] }) {
  if (reviews.length === 0) {
    return <p className="text-sm text-muted-foreground">No reviews yet — be the first to share your thoughts.</p>;
  }

  return (
    <ul className="space-y-6">
      {reviews.map((review) => (
        <li key={review._id} className="border-b border-border pb-6">
          <div className="flex items-center justify-between">
            <RatingStars rating={review.rating} />
            <span className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</span>
          </div>
          <p className="mt-1 text-sm font-medium">
            {review.user?.name ?? 'Anonymous'}
            {review.isVerifiedPurchase && <span className="ml-2 text-xs font-normal text-accent">Verified Purchase</span>}
          </p>
          {review.comment && <p className="mt-2 text-sm text-foreground/90">{review.comment}</p>}
        </li>
      ))}
    </ul>
  );
}
