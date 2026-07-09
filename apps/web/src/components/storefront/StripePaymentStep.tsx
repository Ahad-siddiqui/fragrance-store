'use client';

// Renders after placeOrder succeeds with a Stripe PaymentIntent — mounts
// Stripe Elements with the returned clientSecret and confirms payment
// client-side. The order already exists (status "pending"); the webhook in
// payments.service.ts flips it to "confirmed" once Stripe confirms.
import { useState } from 'react';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { getStripe } from '@/lib/stripe';

function ConfirmForm({ orderId }: { orderId: string }) {
  const stripe = useStripe();
  const elements = useElements();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!stripe || !elements) return;
    setIsSubmitting(true);
    setError(null);

    const { error: confirmError } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/checkout/confirmation/${orderId}`,
      },
    });

    // confirmPayment only returns if there's an immediate error (e.g. a
    // declined card); on success the browser is redirected to return_url.
    if (confirmError) {
      setError(confirmError.message ?? 'Payment could not be confirmed. Please try again.');
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={!stripe || isSubmitting}
        className="h-12 w-full rounded-md bg-primary text-sm font-medium uppercase tracking-wide text-primary-foreground disabled:opacity-60"
      >
        {isSubmitting ? 'Confirming…' : 'Pay Now'}
      </button>
    </form>
  );
}

export function StripePaymentStep({ clientSecret, orderId }: { clientSecret: string; orderId: string }) {
  return (
    <div className="rounded-md border border-border p-6">
      <h2 className="mb-4 font-serif text-xl">Enter Payment Details</h2>
      <Elements stripe={getStripe()} options={{ clientSecret }}>
        <ConfirmForm orderId={orderId} />
      </Elements>
    </div>
  );
}
