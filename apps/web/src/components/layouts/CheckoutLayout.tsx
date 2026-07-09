// Distraction-free checkout chrome — a slim header (logo + secure-checkout
// notice) instead of the full Navbar/Footer, which is a standard
// conversion-rate-optimization pattern (fewer exits during checkout).
import Link from 'next/link';
import { Lock } from 'lucide-react';
import { siteConfig } from '@/config/site';

export function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-secondary/20">
      <header className="border-b border-border bg-background">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="font-serif text-xl tracking-wide">
            {siteConfig.name}
          </Link>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Lock size={14} />
            Secure Checkout
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
