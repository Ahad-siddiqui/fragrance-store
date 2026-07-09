// Global footer — server-renderable aside from the Newsletter form island.
import Link from 'next/link';
import { Instagram, Facebook } from 'lucide-react';
import { siteConfig } from '@/config/site';
import { footerNav } from '@/config/nav';
import { Newsletter } from '@/components/storefront/Newsletter';

export function Footer() {
  return (
    <footer className="border-t border-border bg-secondary/40">
      <div className="container grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="font-serif text-2xl">{siteConfig.name}</p>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">{siteConfig.description}</p>
          <Newsletter className="mt-5" />
          <div className="mt-5 flex gap-4 text-muted-foreground">
            <a href={siteConfig.social.instagram} target="_blank" rel="noreferrer" aria-label="Instagram">
              <Instagram size={18} />
            </a>
            <a href={siteConfig.social.facebook} target="_blank" rel="noreferrer" aria-label="Facebook">
              <Facebook size={18} />
            </a>
          </div>
        </div>

        {footerNav.map((group) => (
          <div key={group.title}>
            <p className="text-sm font-medium uppercase tracking-wide">{group.title}</p>
            <ul className="mt-4 space-y-2">
              {group.items.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-muted-foreground hover:text-foreground">
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-border py-6">
        <div className="container flex flex-col items-center justify-between gap-3 text-xs text-muted-foreground sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>
          <p>Secure checkout · Cash on Delivery · Cards · PayPal · EasyPaisa · JazzCash</p>
        </div>
      </div>
    </footer>
  );
}
