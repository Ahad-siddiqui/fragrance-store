'use client';

// Public storefront layout composition (Navbar + content + Footer). Marked
// 'use client' only so it can use next/dynamic's `ssr: false` for
// CartDrawer (disallowed inside a Server Component) — `children` is still
// passed down from the Server Component route layout that renders
// <MainLayout>, so page content underneath stays server-rendered.
import dynamic from 'next/dynamic';
import { Navbar } from '@/components/shared/Navbar';
import { Footer } from '@/components/shared/Footer';

const CartDrawer = dynamic(() => import('@/components/storefront/CartDrawer').then((mod) => mod.CartDrawer), {
  ssr: false,
});

export function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
