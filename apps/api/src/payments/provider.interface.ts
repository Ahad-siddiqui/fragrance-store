// Strategy-pattern contract every payment gateway implements. Controllers/
// services depend on this interface only, never a concrete provider.
export interface PaymentProvider {
  initiate(
    orderId: string,
    amount: number,
  ): Promise<{ redirectUrl?: string; clientSecret?: string; reference: string }>;
  verifyWebhook(payload: unknown, signature: string): boolean;
  refund(transactionId: string, amount: number): Promise<void>;
}
