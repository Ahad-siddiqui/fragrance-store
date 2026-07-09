// PayPal implementation of PaymentProvider using the Orders v2 REST API
// directly (no SDK dependency beyond fetch) — creates an order in "capture"
// intent and returns the approval link the client redirects to.
import { env } from '../config/env';
import type { PaymentProvider } from './provider.interface';

const BASE_URL = env.paypal.mode === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';

async function getAccessToken(): Promise<string> {
  const credentials = Buffer.from(`${env.paypal.clientId}:${env.paypal.clientSecret}`).toString('base64');
  const response = await fetch(`${BASE_URL}/v1/oauth2/token`, {
    method: 'POST',
    headers: { Authorization: `Basic ${credentials}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
  });
  if (!response.ok) throw new Error('Failed to authenticate with PayPal');
  const data = (await response.json()) as { access_token: string };
  return data.access_token;
}

export class PayPalProvider implements PaymentProvider {
  async initiate(orderId: string, amount: number) {
    if (!env.paypal.clientId) throw new Error('PayPal is not configured');
    const accessToken = await getAccessToken();
    const response = await fetch(`${BASE_URL}/v2/checkout/orders`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [{ reference_id: orderId, amount: { currency_code: 'USD', value: amount.toFixed(2) } }],
      }),
    });
    if (!response.ok) throw new Error('Failed to create PayPal order');
    const data = (await response.json()) as { id: string; links: { rel: string; href: string }[] };
    const approveLink = data.links.find((link) => link.rel === 'approve')?.href;
    return { reference: data.id, redirectUrl: approveLink };
  }

  verifyWebhook() {
    // Full verification requires the PayPal webhook-signature-verification
    // API call with the webhook id + transmission headers; wire this up once
    // a live PayPal webhook id is provisioned for the merchant account.
    return false;
  }

  async refund(transactionId: string, amount: number) {
    const accessToken = await getAccessToken();
    await fetch(`${BASE_URL}/v2/payments/captures/${transactionId}/refund`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: { currency_code: 'USD', value: amount.toFixed(2) } }),
    });
  }
}
