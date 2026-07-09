// EasyPaisa implementation of PaymentProvider — EasyPaisa's Open API uses a
// merchant-specific hashed-request scheme (HMAC-SHA256 over the sorted
// request fields). The exact field list/base URL vary by the merchant
// account type (in-store vs. online), so `storeId`/`hashKey` come from env
// and this integration should be validated against the merchant's actual
// API docs before going live.
import { createHmac, randomUUID } from 'crypto';
import { env } from '../config/env';
import type { PaymentProvider } from './provider.interface';

function sign(fields: Record<string, string>): string {
  const sorted = Object.keys(fields)
    .sort()
    .map((key) => `${key}=${fields[key]}`)
    .join('&');
  return createHmac('sha256', env.easypaisa.hashKey).update(sorted).digest('hex');
}

export class EasyPaisaProvider implements PaymentProvider {
  async initiate(orderId: string, amount: number) {
    if (!env.easypaisa.storeId) throw new Error('EasyPaisa is not configured');

    const reference = `EP-${orderId}-${randomUUID().slice(0, 8)}`;
    const fields: Record<string, string> = {
      storeId: env.easypaisa.storeId,
      orderId: reference,
      amount: amount.toFixed(2),
      postBackURL: `${env.apiBaseUrl}/api/v1/payments/webhook/easypaisa`,
    };
    const hashRequest = sign(fields);

    const response = await fetch(`${env.easypaisa.baseUrl}/easypay/Index.jsf`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ ...fields, hashRequest }).toString(),
    });

    // EasyPaisa's hosted checkout responds with a redirect page rather than
    // JSON; the merchant is redirected to `response.url` to complete payment.
    return { reference, redirectUrl: response.url || `${env.easypaisa.baseUrl}/easypay/Index.jsf` };
  }

  verifyWebhook(payload: unknown, signature: string) {
    if (!env.easypaisa.hashKey || typeof payload !== 'object' || payload === null) return false;
    const fields = payload as Record<string, string>;
    const { hashRequest: _ignored, ...rest } = fields;
    return sign(rest) === signature;
  }

  async refund() {
    throw new Error('EasyPaisa refunds must be initiated through the merchant portal');
  }
}
