// Admin shell — sidebar + topbar. middleware.ts gates this route at the edge
// using the session hint cookie's role; RequireAuth re-checks against the
// real session client-side, and every admin API call is independently
// authorized server-side via RBAC middleware regardless of either check.
import { RequireAuth } from '@/features/auth/components';
import { AdminLayout as AdminShell } from '@/components/layouts/AdminLayout';

const ADMIN_ROLES = ['super_admin', 'admin', 'manager'];

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth roles={ADMIN_ROLES}>
      <AdminShell>{children}</AdminShell>
    </RequireAuth>
  );
}
