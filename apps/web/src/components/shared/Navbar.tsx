'use client';

// Global navigation bar — shared across marketing/shop layouts. Desktop:
// logo, live category links, utility nav, search/account/wishlist/cart
// icons. Mobile: hamburger opens MobileNav; search opens SearchOverlay.
import { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Search, User, Heart, ShoppingBag, Menu } from 'lucide-react';
import { siteConfig } from '@/config/site';
import { mainNav } from '@/config/nav';
import { useCategories } from '@/features/products/hooks';
import { useCart } from '@/features/cart/hooks';
import { useWishlist } from '@/features/wishlist/hooks';
import { useCartUiStore } from '@/store/cart-ui.store';
import { useAuthStore } from '@/store/auth.store';
import { MobileNav } from '@/components/storefront/MobileNav';
import { NotificationBell } from '@/components/storefront/NotificationBell';

// SearchOverlay only ever mounts once the user opens it (see the
// `isSearchOpen && <SearchOverlay />` render below), so loading it via
// next/dynamic keeps its JS out of the Navbar's initial client bundle,
// which otherwise ships on every single page. MobileNav stays mounted
// permanently (even while closed) so its exit transition can play, so
// dynamic-importing it would not save anything.
const SearchOverlay = dynamic(() => import('@/components/storefront/SearchOverlay').then((mod) => mod.SearchOverlay), {
  ssr: false,
});

export function Navbar() {
  const [isMobileNavOpen, setMobileNavOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);

  const { data: categories } = useCategories();
  const { data: cart } = useCart();
  const { data: wishlist } = useWishlist();
  const user = useAuthStore((state) => state.user);
  const openCart = useCartUiStore((state) => state.open);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
      <div className="container flex h-16 items-center justify-between md:h-20">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          aria-label="Open menu"
          className="rounded-md p-2 hover:bg-muted md:hidden"
        >
          <Menu size={22} />
        </button>

        <Link href="/" className="font-serif text-2xl tracking-wide md:text-3xl">
          {siteConfig.name}
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
          {categories?.slice(0, 5).map((category) => (
            <Link
              key={category.id}
              href={`/category/${category.slug}`}
              className="text-sm uppercase tracking-wide text-foreground/80 transition hover:text-foreground"
            >
              {category.name}
            </Link>
          ))}
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm uppercase tracking-wide text-foreground/80 transition hover:text-foreground"
            >
              {item.title}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search"
            className="rounded-md p-2 hover:bg-muted"
          >
            <Search size={20} />
          </button>
          <Link
            href={user ? '/account/wishlist' : '/login'}
            aria-label="Wishlist"
            className="relative hidden rounded-md p-2 hover:bg-muted sm:inline-flex"
          >
            <Heart size={20} />
            {!!wishlist?.productIds.length && (
              <span className="absolute right-0 top-0 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[10px] text-accent-foreground">
                {wishlist.productIds.length}
              </span>
            )}
          </Link>
          <Link
            href={user ? '/account' : '/login'}
            aria-label="Account"
            className="hidden rounded-md p-2 hover:bg-muted sm:inline-flex"
          >
            <User size={20} />
          </Link>
          {user && <NotificationBell />}
          <button type="button" onClick={openCart} aria-label="Open cart" className="relative rounded-md p-2 hover:bg-muted">
            <ShoppingBag size={20} />
            {!!cart?.itemCount && (
              <span className="absolute right-0 top-0 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[10px] text-accent-foreground">
                {cart.itemCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <MobileNav isOpen={isMobileNavOpen} onClose={() => setMobileNavOpen(false)} />
      {isSearchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
    </header>
  );
}
