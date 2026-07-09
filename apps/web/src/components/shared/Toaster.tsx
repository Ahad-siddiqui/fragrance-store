'use client';

// App-wide toast host, mounted once in the root layout. Pair with
// `toast(...)` from `@/lib/toast` — never call `sonner` directly from a
// component so the styling/API stays centralized in one place.
import { Toaster as SonnerToaster } from 'sonner';

export function Toaster() {
  return (
    <SonnerToaster
      position="top-center"
      toastOptions={{
        classNames: {
          toast: 'bg-background text-foreground border border-border shadow-lg font-sans',
          title: 'font-medium',
          description: 'text-muted-foreground',
        },
      }}
    />
  );
}
