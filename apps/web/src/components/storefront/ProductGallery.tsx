'use client';

// Product image gallery — main image + thumbnail rail. Client component
// because it holds "which image is active" state; images themselves are
// still optimized via next/image.
import { useState } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const gallery = images.length > 0 ? images : [''];

  return (
    <div>
      <div className="relative aspect-square w-full overflow-hidden rounded-md bg-secondary">
        {gallery[activeIndex] ? (
          <Image
            src={gallery[activeIndex]}
            alt={name}
            fill
            priority
            sizes="(min-width: 768px) 45vw, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">No image available</div>
        )}
      </div>

      {images.length > 1 && (
        <div className="mt-4 flex gap-3">
          {images.map((image, index) => (
            <button
              key={image + index}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show image ${index + 1}`}
              className={cn(
                'relative h-20 w-16 shrink-0 overflow-hidden rounded-md border-2',
                index === activeIndex ? 'border-accent' : 'border-transparent',
              )}
            >
              <Image src={image} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
