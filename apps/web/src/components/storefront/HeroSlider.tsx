'use client';

// Auto-rotating hero carousel for admin-managed slider content. Only
// mounted when at least one slide exists (see (marketing)/page.tsx),
// so the server-rendered StaticHero covers the empty-state.
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface Slide {
  _id: string;
  title: string;
  imageUrl: string;
}

export function HeroSlider({ slides }: { slides: Slide[] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return undefined;
    const interval = setInterval(() => setActiveIndex((index) => (index + 1) % slides.length), 6000);
    return () => clearInterval(interval);
  }, [slides.length]);

  const active = slides[activeIndex];

  return (
    <section className="relative h-[70vh] min-h-[420px] overflow-hidden bg-primary">
      <AnimatePresence mode="wait">
        <motion.div
          key={active._id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="absolute inset-0"
        >
          <Image src={active.imageUrl} alt={active.title} fill priority className="object-cover" sizes="100vw" />
          <div className="absolute inset-0 bg-black/30" />
        </motion.div>
      </AnimatePresence>

      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center text-white">
        <h1 className="max-w-2xl font-serif text-4xl leading-tight md:text-6xl">{active.title}</h1>
        <Link
          href="/category/all"
          className="mt-8 inline-flex h-12 items-center justify-center rounded-md bg-white px-8 text-sm font-medium uppercase tracking-wide text-black transition hover:opacity-90"
        >
          Shop the Collection
        </Link>
      </div>

      {slides.length > 1 && (
        <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 gap-2">
          {slides.map((slide, index) => (
            <button
              key={slide._id}
              type="button"
              aria-label={`Show slide ${index + 1}`}
              onClick={() => setActiveIndex(index)}
              className={cn('h-1.5 rounded-full transition-all', index === activeIndex ? 'w-6 bg-white' : 'w-1.5 bg-white/50')}
            />
          ))}
        </div>
      )}
    </section>
  );
}
