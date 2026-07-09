// payments service — selects the correct PaymentProvider strategy, records
// transactions, verifies webhooks, handles refunds. checkout.service.ts calls
// `initiate` synchronously while placing an order; webhook handlers below
// call back in asynchronously once the gateway confirms/declines payment.
import { paymentsRepository } from './payments.repository';
import { AppError } from '../../utils/appError';
import { logger } from '../../utils/logger';
import { CodProvider } from '../../payments/cod.provider';
import { StripeProvider } from '../../payments/stripe.provider';
import { PayPalProvider } from '../../payments/paypal.provider';
import { EasyPaisaProvider } from '../../payments/easypaisa.provider';
import { JazzCashProvider } from '../../payments/jazzcash.provider';
import type { PaymentProvider } from '../../payments/provider.interface';
import type { IPayment } from '../../models';

export type PaymentMethod = 'cod' | 'stripe' | 'paypal' | 'easypaisa' | 'jazzcash';

const providers: Record<PaymentMethod, PaymentProvider> = {
  cod: new CodProvider(),
  stripe: new StripeProvider(),
  paypal: new PayPalProvider(),
  easypaisa: new EasyPaisaProvider(),
  jazzcash: new JazzCashProvider(),
};

export const paymentsService = {
  providerFor(method: PaymentMethod) {
    return providers[method];
  },

  async initiateAndRecord(orderId: string, method: PaymentMethod, amount: number) {
    const provider = providers[method];
    const result = await provider.initiate(orderId, amount);
    const payment = await paymentsRepository.create({
      order: orderId as never,
      provider: method,
      reference: result.reference,
      amount,
      // Every method starts "pending": COD is settled physically on
      // delivery (a staff action, not a webhook), while the online
      // gateways flip this via their respective webhook handlers.
      status: 'pending',
    });
    return { payment, ...result };
  },

  async handleStripeWebhook(rawBody: Buffer, signature: string) {
    const provider = providers.stripe as StripeProvider;
    if (!provider.verifyWebhook(rawBody, signature)) {
      throw new AppError('Invalid Stripe webhook signature', 400, 'INVALID_SIGNATURE');
    }

    const event = JSON.parse(rawBody.toString()) as {
      type: string;
      data: { object: { id: string; metadata?: { orderId?: string } } };
    };

    const intent = event.data.object;
    const payment = await paymentsRepository.findByReference('stripe', intent.id);
    if (!payment) {
      logger.warn(`Stripe webhook for unknown payment reference: ${intent.id}`);
      return;
    }

    if (event.type === 'payment_intent.succeeded') {
      await paymentsRepository.updateStatus(String(payment._id), 'succeeded');
      await paymentsRepository.updateOrderStatus(String(payment.order), 'confirmed');
    } else if (event.type === 'payment_intent.payment_failed') {
      await paymentsRepository.updateStatus(String(payment._id), 'failed');
    }
  },

  async handleGenericWebhook(method: 'easypaisa' | 'jazzcash', payload: Record<string, string>, signature: string) {
    const provider = providers[method];
    if (!provider.verifyWebhook(payload, signature)) {
      throw new AppError('Invalid webhook signature', 400, 'INVALID_SIGNATURE');
    }

    const reference = method === 'easypaisa' ? payload.orderId : payload.pp_TxnRefNo;
    const succeeded = method === 'easypaisa' ? payload.status === '0000' : payload.pp_ResponseCode === '000';

    const payment = await paymentsRepository.findByReference(method, reference);
    if (!payment) {
      logger.warn(`${method} webhook for unknown payment reference: ${reference}`);
      return;
    }

    const status: IPayment['status'] = succeeded ? 'succeeded' : 'failed';
    await paymentsRepository.updateStatus(String(payment._id), status);
    if (succeeded) {
      await paymentsRepository.updateOrderStatus(String(payment.order), 'confirmed');
    }
  },
};
