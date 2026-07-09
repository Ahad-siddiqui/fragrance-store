// Fallback hero shown when no admin-managed slider content exists yet
// (e.g. a fresh install) — pure/server-renderable so the homepage never
// ships blank above the fold.
import Link from 'next/link';

export function StaticHero() {
  return (
    <section className="relative flex h-[70vh] min-h-[420px] items-center justify-center overflow-hidden bg-primary text-primary-foreground">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.08),_transparent_60%)]" />
      <div className="relative z-10 mx-auto max-w-2xl px-6 text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-primary-foreground/70">The Maison Collection</p>
        <h1 className="mt-4 font-serif text-4xl leading-tight md:text-6xl">Fragrance, considered.</h1>
        <p className="mx-auto mt-4 max-w-md text-primary-foreground/80">
          Rare houses and iconic scents, curated for those who notice the details.
        </p>
        <Link
          href="/category/all"
          className="mt-8 inline-flex h-12 items-center justify-center rounded-md bg-primary-foreground px-8 text-sm font-medium uppercase tracking-wide text-primary transition hover:opacity-90"
        >
          Shop the Collection
        </Link>
      </div>
    </section>
  );
}
