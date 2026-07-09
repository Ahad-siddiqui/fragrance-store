'use client';

// Newsletter signup — posts to the public /marketing/newsletter endpoint
// (see newsletter module). Used in the Footer and as a homepage section.
import { useState } from 'react';
import { apiClient } from '@/lib/axios';
import { toast } from '@/lib/toast';

export function Newsletter({ className }: { className?: string }) {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!email) return;
    setIsSubmitting(true);
    try {
      await apiClient.post('/newsletter/subscribe', { email });
      toast.success("You're subscribed — welcome to Maison.");
      setEmail('');
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={className}>
      <div className="flex max-w-md gap-2">
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Your email address"
          className="h-11 flex-1 rounded-md border border-border bg-background px-4 text-sm outline-none focus:ring-2 focus:ring-accent"
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className="h-11 shrink-0 rounded-md bg-primary px-5 text-sm font-medium uppercase tracking-wide text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
        >
          {isSubmitting ? '…' : 'Subscribe'}
        </button>
      </div>
    </form>
  );
}
