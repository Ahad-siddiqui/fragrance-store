'use client';

// Expand/collapse FAQ list — client island so the surrounding /faqs page can
// stay a Server Component for SEO while still getting interactive disclosure.
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-border">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <div key={item.question}>
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : index)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 py-4 text-left"
            >
              <span className="font-medium">{item.question}</span>
              <ChevronDown
                size={18}
                className={`shrink-0 text-muted-foreground transition-transform ${isOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {isOpen && <p className="pb-4 text-sm leading-relaxed text-muted-foreground">{item.answer}</p>}
          </div>
        );
      })}
    </div>
  );
}
