// Reusable status pill — one color map covers every module's status enum
// (order status, product status, review status, coupon status, etc.).
import { cn } from '@/lib/utils';

const COLOR_MAP: Record<string, string> = {
  active: 'bg-green-100 text-green-800',
  published: 'bg-green-100 text-green-800',
  approved: 'bg-green-100 text-green-800',
  confirmed: 'bg-blue-100 text-blue-800',
  shipped: 'bg-blue-100 text-blue-800',
  delivered: 'bg-green-100 text-green-800',
  pending: 'bg-amber-100 text-amber-800',
  draft: 'bg-amber-100 text-amber-800',
  inactive: 'bg-gray-100 text-gray-700',
  disabled: 'bg-gray-100 text-gray-700',
  rejected: 'bg-red-100 text-red-800',
  cancelled: 'bg-red-100 text-red-800',
  expired: 'bg-red-100 text-red-800',
  suspended: 'bg-red-100 text-red-800',
  archived: 'bg-gray-100 text-gray-700',
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize',
        COLOR_MAP[status] ?? 'bg-gray-100 text-gray-700',
      )}
    >
      {status}
    </span>
  );
}
