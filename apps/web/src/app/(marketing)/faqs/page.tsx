// FAQs page — Server Component, fetches FAQs grouped by category.
import type { Metadata } from 'next';
import { serverGet } from '@/lib/server-fetch';
import { FaqAccordion } from '@/components/storefront/FaqAccordion';

interface FaqGroup {
  category: string;
  items: { question: string; answer: string }[];
}

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description: 'Answers to common questions about orders, shipping, returns, and our fragrances.',
  alternates: { canonical: '/faqs' },
};

export default async function FaqsPage() {
  const { data: groups } = await serverGet<FaqGroup[]>('/storefront/faqs', { revalidate: 300 });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: groups.flatMap((group) =>
      group.items.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    ),
  };

  return (
    <div className="container max-w-3xl py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="mb-10 text-center">
        <h1 className="font-serif text-4xl">Frequently Asked Questions</h1>
        <p className="mt-3 text-muted-foreground">Everything you need to know about shopping with us.</p>
      </div>

      {groups.length === 0 ? (
        <p className="py-16 text-center text-muted-foreground">
          No FAQs published yet. Reach out via our{' '}
          <a href="/contact" className="text-accent underline underline-offset-4">
            contact page
          </a>{' '}
          for help.
        </p>
      ) : (
        <div className="space-y-10">
          {groups.map((group) => (
            <section key={group.category}>
              <h2 className="mb-2 font-serif text-2xl">{group.category}</h2>
              <FaqAccordion items={group.items} />
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
