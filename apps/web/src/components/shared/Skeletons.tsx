// Reusable skeleton loaders — keep layout-shift-free loading states across
// the storefront (Core Web Vitals: CLS).
import { cn } from '@/lib/utils';

function Bone({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-md bg-muted', className)} />;
}

export function ProductCardSkeleton() {
  return (
    <div>
      <Bone className="aspect-[4/5] w-full" />
      <Bone className="mt-3 h-3 w-1/3" />
      <Bone className="mt-2 h-4 w-2/3" />
      <Bone className="mt-2 h-4 w-1/4" />
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="container grid gap-10 py-10 md:grid-cols-2">
      <Bone className="aspect-square w-full" />
      <div className="space-y-4">
        <Bone className="h-4 w-1/4" />
        <Bone className="h-8 w-3/4" />
        <Bone className="h-4 w-1/3" />
        <Bone className="h-24 w-full" />
        <Bone className="h-12 w-full" />
      </div>
    </div>
  );
}

export function TableRowSkeleton({ columns = 4 }: { columns?: number }) {
  return (
    <tr>
      {Array.from({ length: columns }).map((_, index) => (
        <td key={index} className="px-4 py-3">
          <Bone className="h-4 w-full" />
        </td>
      ))}
    </tr>
  );
}
