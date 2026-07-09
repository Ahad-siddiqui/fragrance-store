// Read-only star rating display — pure/server-renderable, no client JS needed.
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RatingStarsProps {
  rating: number;
  count?: number;
  size?: number;
  className?: string;
}

export function RatingStars({ rating, count, size = 14, className }: RatingStarsProps) {
  return (
    <div className={cn('flex items-center gap-1', className)}>
      <div className="flex items-center" role="img" aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
        {Array.from({ length: 5 }).map((_, index) => (
          <Star
            key={index}
            size={size}
            className={cn(
              index < Math.round(rating) ? 'fill-accent text-accent' : 'fill-transparent text-border',
            )}
          />
        ))}
      </div>
      {typeof count === 'number' && (
        <span className="text-xs text-muted-foreground">
          {rating > 0 ? rating.toFixed(1) : 'No reviews'} {count > 0 && `(${count})`}
        </span>
      )}
    </div>
  );
}
