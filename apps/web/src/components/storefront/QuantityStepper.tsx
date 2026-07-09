'use client';

// Small +/- quantity control shared by the PDP and the cart drawer/page.
import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  className?: string;
}

export function QuantityStepper({ value, onChange, min = 1, max = 20, disabled, className }: QuantityStepperProps) {
  return (
    <div className={cn('flex items-center border border-border rounded-md', className)}>
      <button
        type="button"
        disabled={disabled || value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        aria-label="Decrease quantity"
        className="flex h-9 w-9 items-center justify-center text-foreground disabled:opacity-30"
      >
        <Minus size={14} />
      </button>
      <span className="w-8 text-center text-sm tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        disabled={disabled || value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        aria-label="Increase quantity"
        className="flex h-9 w-9 items-center justify-center text-foreground disabled:opacity-30"
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
