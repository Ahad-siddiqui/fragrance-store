'use client';

// Full-width search overlay triggered from the Navbar. Debounced live
// results while typing; Enter or "View all results" navigates to the
// dedicated /search page for the full paginated/filterable list.
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Search, X, Loader2 } from 'lucide-react';
import { useDebounce } from '@/hooks/use-debounce';
import { useProducts } from '@/features/products/hooks';
import { formatCurrency } from '@/lib/utils';

export function SearchOverlay({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('');
  const debounced = useDebounce(query, 300);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const { data, isFetching } = useProducts({ search: debounced, limit: 6 });
  const results = debounced.length > 1 ? data?.data ?? [] : [];

  useEffect(() => {
    inputRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  function goToResults() {
    if (!query.trim()) return;
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-[70] bg-background">
      <div className="mx-auto flex h-full max-w-3xl flex-col px-6 py-8">
        <div className="flex items-center gap-3 border-b border-border pb-4">
          <Search size={20} className="text-muted-foreground" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && goToResults()}
            placeholder="Search fragrances, brands…"
            className="flex-1 bg-transparent font-serif text-xl outline-none placeholder:text-muted-foreground"
          />
          {isFetching && <Loader2 size={18} className="animate-spin text-muted-foreground" />}
          <button type="button" onClick={onClose} aria-label="Close search" className="rounded-md p-1 hover:bg-muted">
            <X size={20} />
          </button>
        </div>

        <div className="mt-6 flex-1 overflow-y-auto">
          {results.length > 0 && (
            <ul className="space-y-4">
              {results.map((product) => (
                <li key={product._id}>
                  <Link
                    href={`/products/${product.slug}`}
                    onClick={onClose}
                    className="flex items-center gap-4 rounded-md p-2 hover:bg-muted"
                  >
                    <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded bg-secondary">
                      {product.images?.[0] && (
                        <Image src={product.images[0]} alt={product.name} fill className="object-cover" sizes="56px" />
                      )}
                    </div>
                    <div>
                      <p className="text-xs uppercase text-muted-foreground">{product.brand?.name}</p>
                      <p className="font-medium">{product.name}</p>
                      <p className="text-sm text-muted-foreground">{formatCurrency(product.minPrice)}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {debounced.length > 1 && !isFetching && results.length === 0 && (
            <p className="py-8 text-center text-muted-foreground">No results for &ldquo;{debounced}&rdquo;.</p>
          )}

          {results.length > 0 && (
            <button type="button" onClick={goToResults} className="mt-6 text-sm font-medium text-accent underline">
              View all results
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
