// refunds service — coordinates with the PaymentProvider strategy to process
// refunds triggered by an approved return, plus generic admin read access.
import { refundsRepository } from './refunds.repository';
import { createCrudService } from '../../utils/crud.service';
import { logger } from '../../utils/logger';
import { Payment, type IReturn, type IRefund } from '../../models';
import { CodProvider } from '../../payments/cod.provider';
import { StripeProvider } from '../../payments/stripe.provider';
import { PayPalProvider } from '../../payments/paypal.provider';
import { EasyPaisaProvider } from '../../payments/easypaisa.provider';
import { JazzCashProvider } from '../../payments/jazzcash.provider';
import type { PaymentProvider } from '../../payments/provider.interface';

type PaymentMethod = 'cod' | 'stripe' | 'paypal' | 'easypaisa' | 'jazzcash';

// Mirrors payments.service.ts's provider map — kept independent (rather than
// importing paymentsService) so the refunds module has no runtime dependency
// on the payments module beyond the shared provider strategies + interface.
const providers: Record<PaymentMethod, PaymentProvider> = {
  cod: new CodProvider(),
  stripe: new StripeProvider(),
  paypal: new PayPalProvider(),
  easypaisa: new EasyPaisaProvider(),
  jazzcash: new JazzCashProvider(),
};

const baseService = createCrudService<IRefund>(refundsRepository, {
  resourceName: 'Refund',
});

export const refundsService = {
  list: baseService.list,
  getById: baseService.getById,

  // Called from returns.service.ts once a return has been approved. Never
  // throws — a provider/config failure is captured as a 'failed' Refund
  // record so admins have an auditable trail instead of a crashed request.
  async processForReturn(returnDoc: IReturn): Promise<IRefund> {
    const orderId = String(returnDoc.order);
    const succeededPayment = await Payment.findOne({ order: orderId, status: 'succeeded' });
    // Fall back to the most recent payment attempt for the order (e.g. a
    // COD payment, which is created as 'pending' and never programmatically
    // capturable) purely so the Refund's required `payment` reference has
    // something to point at for audit purposes.
    const fallbackPayment = succeededPayment ?? (await Payment.findOne({ order: orderId }).sort('-createdAt'));

    if (!fallbackPayment) {
      logger.error(`No payment record found for order ${orderId}; cannot create a refund for return ${String(returnDoc._id)}`);
      throw new Error(`No payment record found for order ${orderId}`);
    }

    const refund = await refundsRepository.create({
      return: returnDoc._id as never,
      payment: fallbackPayment._id as never,
      amount: fallbackPayment.amount,
      status: 'pending',
    });

    if (!succeededPayment) {
      logger.warn(
        `Return ${String(returnDoc._id)} has no succeeded payment to refund (provider: ${fallbackPayment.provider}); marking refund as failed.`,
      );
      const failed = await refundsRepository.updateById(String(refund._id), { status: 'failed' });
      return failed ?? refund;
    }

    const provider = providers[succeededPayment.provider as PaymentMethod];

    try {
      await provider.refund(succeededPayment.reference, succeededPayment.amount);
      await Payment.findByIdAndUpdate(succeededPayment._id, { status: 'refunded' });
      const processed = await refundsRepository.updateById(String(refund._id), { status: 'processed' });
      return processed ?? refund;
    } catch (error) {
      logger.error(
        `Refund provider call failed for return ${String(returnDoc._id)} (payment ${String(succeededPayment._id)}): ${
          (error as Error).message
        }`,
      );
      const failed = await refundsRepository.updateById(String(refund._id), { status: 'failed' });
      return failed ?? refund;
    }
  },
};
