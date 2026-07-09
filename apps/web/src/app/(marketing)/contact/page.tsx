// Contact page — Server Component shell (SEO metadata) wrapping the client
// ContactForm island.
import type { Metadata } from 'next';
import { Mail, MapPin, Phone } from 'lucide-react';
import { siteConfig } from '@/config/site';
import { ContactForm } from '@/components/storefront/ContactForm';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: `Get in touch with the ${siteConfig.name} concierge team.`,
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  return (
    <div className="container max-w-5xl py-12">
      <div className="mb-10 text-center">
        <h1 className="font-serif text-4xl">Get in Touch</h1>
        <p className="mt-3 text-muted-foreground">
          Our concierge team is here to help with orders, gifting, and fragrance recommendations.
        </p>
      </div>

      <div className="grid gap-12 md:grid-cols-[280px_1fr]">
        <div className="space-y-6">
          <div className="flex items-start gap-3">
            <Mail size={18} className="mt-0.5 shrink-0 text-accent" />
            <div>
              <p className="text-sm font-medium">Email</p>
              <p className="text-sm text-muted-foreground">{siteConfig.contactEmail}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone size={18} className="mt-0.5 shrink-0 text-accent" />
            <div>
              <p className="text-sm font-medium">Concierge Line</p>
              <p className="text-sm text-muted-foreground">Mon–Fri, 9am–6pm</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin size={18} className="mt-0.5 shrink-0 text-accent" />
            <div>
              <p className="text-sm font-medium">Response Time</p>
              <p className="text-sm text-muted-foreground">We reply within one business day.</p>
            </div>
          </div>
        </div>

        <ContactForm />
      </div>
    </div>
  );
}
