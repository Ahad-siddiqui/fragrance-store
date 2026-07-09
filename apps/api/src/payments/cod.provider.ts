// Cash on Delivery implementation of PaymentProvider — no external gateway,
// order is confirmed immediately with payment status "pending".
import type { PaymentProvider } from './provider.interface';

export class CodProvider implements PaymentProvider {
  async initiate(orderId: string, amount: number) {
    return { reference: orderId };
  }
  verifyWebhook(payload: unknown, signature: string) {
    return true;
  }
  async refund(transactionId: string, amount: number) {}
}
