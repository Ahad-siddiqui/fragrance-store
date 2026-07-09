'use client';

// Mobile slide-in navigation drawer — categories, account, and utility
// links collapsed behind the Navbar's hamburger button on small screens.
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCategories } from '@/features/products/hooks';
import { useAuthStore } from '@/store/auth.store';
import { mainNav } from '@/config/nav';

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MobileNav({ isOpen, onClose }: MobileNavProps) {
  const { data: categories } = useCategories();
  const user = useAuthStore((state) => state.user);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[65] md:hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50"
            onClick={onClose}
          />
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'tween', duration: 0.25 }}
            className="absolute left-0 top-0 h-full w-full max-w-xs overflow-y-auto bg-background p-6"
          >
            <div className="mb-6 flex items-center justify-between">
              <span className="font-serif text-xl">Menu</span>
              <button type="button" onClick={onClose} aria-label="Close menu" className="rounded-md p-1 hover:bg-muted">
                <X size={20} />
              </button>
            </div>

            <nav className="space-y-1">
              {categories?.map((category) => (
                <Link
                  key={category.id}
                  href={`/category/${category.slug}`}
                  onClick={onClose}
                  className="block rounded-md px-2 py-3 text-sm hover:bg-muted"
                >
                  {category.name}
                </Link>
              ))}
              <div className="my-3 border-t border-border" />
              {mainNav.map((item) => (
                <Link key={item.href} href={item.href} onClick={onClose} className="block rounded-md px-2 py-3 text-sm hover:bg-muted">
                  {item.title}
                </Link>
              ))}
              <div className="my-3 border-t border-border" />
              <Link
                href={user ? '/account' : '/login'}
                onClick={onClose}
                className="block rounded-md px-2 py-3 text-sm hover:bg-muted"
              >
                {user ? 'My Account' : 'Sign In'}
              </Link>
            </nav>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
