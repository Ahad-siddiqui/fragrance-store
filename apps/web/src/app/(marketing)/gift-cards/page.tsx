// Gift cards page — Server Component shell (SEO metadata) wrapping the
// client GiftCardBalanceChecker island, matching the contact/faqs page shell
// pattern (container, font-serif headings).
import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import { GiftCardBalanceChecker } from '@/components/storefront/GiftCardBalanceChecker';

export const metadata: Metadata = {
  title: 'Gift Cards',
  description: `Give the gift of choice with a ${siteConfig.name} gift card — the perfect present when you're not sure which scent to choose.`,
  alternates: { canonical: '/gift-cards' },
};

export default function GiftCardsPage() {
  return (
    <div className="container max-w-3xl py-12">
      <div className="mb-10 text-center">
        <h1 className="font-serif text-4xl">Gift Cards</h1>
        <p className="mt-3 text-muted-foreground">
          The perfect gift when you&apos;re not sure which scent to choose. A {siteConfig.name} gift card lets your
          loved ones select the fragrance that speaks to them — delivered straight to their inbox, redeemable any
          time.
        </p>
      </div>

      <section className="rounded-lg border border-border p-8">
        <h2 className="font-serif text-2xl">Check Your Balance</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Enter the code from your gift card to see the remaining balance, status, and expiry date.
        </p>
        <div className="mt-6">
          <GiftCardBalanceChecker />
        </div>
      </section>

      <p className="mt-10 text-center text-sm text-muted-foreground">
        Looking to purchase a gift card for someone special? Reach out to our{' '}
        <a href="/contact" className="text-accent underline underline-offset-4">
          concierge team
        </a>{' '}
        and we&apos;ll take care of the rest.
      </p>
    </div>
  );
}
