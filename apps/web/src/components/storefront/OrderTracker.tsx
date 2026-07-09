// Visual order-status timeline — pure/presentational. Cancelled orders get
// a distinct single-state treatment since they exit the normal progression.
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { OrderStatus } from '@/features/orders/types';

const STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'pending', label: 'Order Placed' },
  { status: 'confirmed', label: 'Confirmed' },
  { status: 'shipped', label: 'Shipped' },
  { status: 'delivered', label: 'Delivered' },
];

export function OrderTracker({ status }: { status: OrderStatus }) {
  if (status === 'cancelled') {
    return (
      <div className="flex items-center gap-2 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
        <X size={16} />
        This order was cancelled.
      </div>
    );
  }

  const activeIndex = STEPS.findIndex((step) => step.status === status);

  return (
    <div className="flex items-center">
      {STEPS.map((step, index) => {
        const isDone = index <= activeIndex;
        return (
          <div key={step.status} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-2">
              <div
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-medium',
                  isDone ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground',
                )}
              >
                {isDone ? <Check size={14} /> : index + 1}
              </div>
              <span className={cn('text-xs', isDone ? 'text-foreground' : 'text-muted-foreground')}>{step.label}</span>
            </div>
            {index < STEPS.length - 1 && (
              <div className={cn('mx-2 h-0.5 flex-1', index < activeIndex ? 'bg-primary' : 'bg-border')} />
            )}
          </div>
        );
      })}
    </div>
  );
}
