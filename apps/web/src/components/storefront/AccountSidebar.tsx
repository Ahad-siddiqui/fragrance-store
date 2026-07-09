'use client';

// Account section sidebar nav — orders/wishlist/addresses/loyalty, plus
// sign out. Highlights the active section via usePathname.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutGrid, Package, Heart, MapPin, Gift, RotateCcw, FileText, Users, Bell, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLogout } from '@/features/auth/hooks';

const links = [
  { href: '/account', label: 'Overview', icon: LayoutGrid, exact: true },
  { href: '/account/orders', label: 'Orders', icon: Package },
  { href: '/account/wishlist', label: 'Wishlist', icon: Heart },
  { href: '/account/addresses', label: 'Addresses', icon: MapPin },
  { href: '/account/invoices', label: 'Invoices', icon: FileText },
  { href: '/account/returns', label: 'Returns', icon: RotateCcw },
  { href: '/account/loyalty', label: 'Loyalty', icon: Gift },
  { href: '/account/referrals', label: 'Referrals', icon: Users },
  { href: '/account/notifications', label: 'Notifications', icon: Bell },
];

export function AccountSidebar() {
  const pathname = usePathname();
  const logout = useLogout();

  return (
    <nav className="space-y-1">
      {links.map(({ href, label, icon: Icon, exact }) => {
        const isActive = exact ? pathname === href : pathname?.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition',
              isActive ? 'bg-primary text-primary-foreground' : 'text-foreground/80 hover:bg-muted',
            )}
          >
            <Icon size={16} />
            {label}
          </Link>
        );
      })}
      <button
        type="button"
        onClick={() => logout.mutate()}
        className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm text-foreground/80 transition hover:bg-muted"
      >
        <LogOut size={16} />
        Sign Out
      </button>
    </nav>
  );
}
