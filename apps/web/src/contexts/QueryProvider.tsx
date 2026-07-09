'use client';

// TanStack Query provider — wraps the app so server-state hooks work
// client-side. One QueryClient instance per browser session (useState
// ensures it survives re-renders but isn't shared across users on the server).
import { useState } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { makeQueryClient } from '@/lib/query-client';
import { AuthProvider } from './AuthProvider';

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => makeQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>{children}</AuthProvider>
    </QueryClientProvider>
  );
}
