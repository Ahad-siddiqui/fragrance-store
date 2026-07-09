import { ProductGridSkeleton } from '@/components/shared/Skeletons';

export default function CategoryLoading() {
  return (
    <div className="container py-8">
      <div className="mb-6 h-8 w-48 animate-pulse rounded-md bg-muted" />
      <ProductGridSkeleton count={12} />
    </div>
  );
}
