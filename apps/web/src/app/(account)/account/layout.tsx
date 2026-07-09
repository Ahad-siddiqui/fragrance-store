// Account layout — sidebar nav (orders/wishlist/addresses/loyalty).
// middleware.ts gates this route at the edge using the session hint cookie;
// RequireAuth is the client-side second check against the real session.
import { RequireAuth } from '@/features/auth/components';
import { MainLayout } from '@/components/layouts/MainLayout';
import { AccountSidebar } from '@/components/storefront/AccountSidebar';

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <MainLayout>
        <div className="container grid gap-8 py-10 md:grid-cols-[220px_1fr]">
          <AccountSidebar />
          <div>{children}</div>
        </div>
      </MainLayout>
    </RequireAuth>
  );
}
