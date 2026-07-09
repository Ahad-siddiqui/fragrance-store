'use client';

// Admin shell layout composition — Sidebar (grouped nav from config/nav.ts)
// + Topbar (current user + sign out) + content area. Every /admin/* page
// renders inside this shell via app/admin/layout.tsx.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { adminNav } from '@/config/nav';
import { useAuthStore } from '@/store/auth.store';
import { useLogout } from '@/features/auth/hooks';

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();

  return (
    <div className="flex min-h-screen bg-secondary/40">
      <aside className="hidden w-64 shrink-0 border-r border-border bg-background lg:block">
        <div className="flex h-16 items-center border-b border-border px-6">
          <span className="text-lg font-semibold tracking-tight">Maison Admin</span>
        </div>
        <nav className="space-y-6 px-4 py-6">
          {adminNav.map((group) => (
            <div key={group.section}>
              <p className="px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {group.section}
              </p>
              <div className="mt-2 space-y-1">
                {group.items.map((item) => {
                  const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`block rounded-md px-2 py-2 text-sm font-medium transition-colors ${
                        isActive ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted'
                      }`}
                    >
                      {item.title}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border bg-background px-6">
          <span className="text-lg font-semibold lg:hidden">Maison Admin</span>
          <div className="ml-auto flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{user?.name}</span>
            <button
              type="button"
              onClick={() => logout.mutate()}
              className="rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted"
            >
              Sign out
            </button>
          </div>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
