// Stripe implementation of PaymentProvider. Uses PaymentIntents so the
// frontend confirms payment client-side with Stripe Elements/@stripe/js
// using the returned clientSecret — the server never touches card data.
import Stripe from 'stripe';
import { env } from '../config/env';
import type { PaymentProvider } from './provider.interface';

function getClient(): Stripe {
  if (!env.stripe.secretKey) {
    throw new Error('Stripe is not configured (STRIPE_SECRET_KEY missing)');
  }
  return new Stripe(env.stripe.secretKey, { apiVersion: '2024-06-20' });
}

export class StripeProvider implements PaymentProvider {
  async initiate(orderId: string, amount: number) {
    const stripe = getClient();
    const intent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: env.stripe.currency,
      metadata: { orderId },
      automatic_payment_methods: { enabled: true },
    });
    return { reference: intent.id, clientSecret: intent.client_secret ?? undefined };
  }

  verifyWebhook(payload: unknown, signature: string) {
    if (!env.stripe.webhookSecret) return false;
    try {
      const stripe = getClient();
      stripe.webhooks.constructEvent(payload as string | Buffer, signature, env.stripe.webhookSecret);
      return true;
    } catch {
      return false;
    }
  }

  async refund(transactionId: string, amount: number) {
    const stripe = getClient();
    await stripe.refunds.create({ payment_intent: transactionId, amount: Math.round(amount * 100) });
  }
}
