'use client';

// Brand + price-range filters. Reads/writes the URL search params directly
// (no local "applied" state) so filters are shareable/bookmarkable links
// and the listing page can stay a Server Component.
import { useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { X, SlidersHorizontal } from 'lucide-react';
import { useBrands } from '@/features/products/hooks';
import { useFiltersUiStore } from '@/store/filters.store';
import { withParams } from '@/lib/search-params';
import { cn } from '@/lib/utils';

export function FilterToggleButton() {
  const togglePanel = useFiltersUiStore((state) => state.togglePanel);
  return (
    <button
      type="button"
      onClick={togglePanel}
      className="flex h-10 items-center gap-2 rounded-md border border-border px-3 text-sm lg:hidden"
    >
      <SlidersHorizontal size={16} />
      Filters
    </button>
  );
}

export function FilterSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { data: brands } = useBrands();
  const isPanelOpen = useFiltersUiStore((state) => state.isPanelOpen);
  const togglePanel = useFiltersUiStore((state) => state.togglePanel);

  const activeBrand = searchParams.get('brand') ?? '';
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') ?? '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') ?? '');

  function applyPriceRange() {
    router.push(`${pathname}${withParams(searchParams, { minPrice: minPrice || undefined, maxPrice: maxPrice || undefined })}`);
  }

  function setBrand(brandId: string) {
    router.push(`${pathname}${withParams(searchParams, { brand: activeBrand === brandId ? undefined : brandId })}`);
  }

  const hasActiveFilters = !!(activeBrand || searchParams.get('minPrice') || searchParams.get('maxPrice'));

  return (
    <>
      <aside className={cn('hidden lg:block', 'w-56 shrink-0')}>
        <FilterContent
          brands={brands ?? []}
          activeBrand={activeBrand}
          setBrand={setBrand}
          minPrice={minPrice}
          maxPrice={maxPrice}
          setMinPrice={setMinPrice}
          setMaxPrice={setMaxPrice}
          applyPriceRange={applyPriceRange}
          hasActiveFilters={hasActiveFilters}
          onClear={() => router.push(pathname)}
        />
      </aside>

      {isPanelOpen && (
        <div className="fixed inset-0 z-[65] lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={togglePanel} aria-hidden="true" />
          <div className="absolute right-0 top-0 h-full w-full max-w-xs overflow-y-auto bg-background p-6">
            <div className="mb-6 flex items-center justify-between">
              <span className="font-serif text-lg">Filters</span>
              <button type="button" onClick={togglePanel} aria-label="Close filters" className="rounded-md p-1 hover:bg-muted">
                <X size={20} />
              </button>
            </div>
            <FilterContent
              brands={brands ?? []}
              activeBrand={activeBrand}
              setBrand={setBrand}
              minPrice={minPrice}
              maxPrice={maxPrice}
              setMinPrice={setMinPrice}
              setMaxPrice={setMaxPrice}
              applyPriceRange={() => {
                applyPriceRange();
                togglePanel();
              }}
              hasActiveFilters={hasActiveFilters}
              onClear={() => {
                router.push(pathname);
                togglePanel();
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}

interface FilterContentProps {
  brands: { _id: string; name: string }[];
  activeBrand: string;
  setBrand: (id: string) => void;
  minPrice: string;
  maxPrice: string;
  setMinPrice: (value: string) => void;
  setMaxPrice: (value: string) => void;
  applyPriceRange: () => void;
  hasActiveFilters: boolean;
  onClear: () => void;
}

function FilterContent({
  brands,
  activeBrand,
  setBrand,
  minPrice,
  maxPrice,
  setMinPrice,
  setMaxPrice,
  applyPriceRange,
  hasActiveFilters,
  onClear,
}: FilterContentProps) {
  return (
    <div className="space-y-8">
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-medium uppercase tracking-wide">Brand</h3>
          {hasActiveFilters && (
            <button type="button" onClick={onClear} className="text-xs text-accent underline">
              Clear all
            </button>
          )}
        </div>
        <ul className="space-y-2">
          {brands.map((brand) => (
            <li key={brand._id}>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={activeBrand === brand._id}
                  onChange={() => setBrand(brand._id)}
                  className="h-4 w-4 rounded border-border accent-accent"
                />
                {brand.name}
              </label>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-medium uppercase tracking-wide">Price</h3>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(event) => setMinPrice(event.target.value)}
            placeholder="Min"
            className="h-9 w-full rounded-md border border-border bg-background px-2 text-sm outline-none focus:ring-2 focus:ring-accent"
          />
          <span className="text-muted-foreground">–</span>
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            placeholder="Max"
            className="h-9 w-full rounded-md border border-border bg-background px-2 text-sm outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
        <button
          type="button"
          onClick={applyPriceRange}
          className="mt-3 h-9 w-full rounded-md border border-border text-sm hover:bg-muted"
        >
          Apply
        </button>
      </div>
    </div>
  );
}
