// payments controller — parses req/res, delegates to payments.service.ts and the
// PaymentProvider strategy in src/payments/. The Stripe webhook route relies
// on app.ts mounting `express.raw()` for this exact path *before* the global
// `express.json()` parser, so `req.body` here is the untouched raw Buffer
// required for signature verification.
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { AppError } from '../../utils/appError';
import { paymentsService } from './payments.service';

export const stripeWebhook = asyncHandler(async (req: Request, res: Response) => {
  const signature = req.headers['stripe-signature'];
  if (typeof signature !== 'string') throw new AppError('Missing Stripe signature header', 400, 'MISSING_SIGNATURE');
  await paymentsService.handleStripeWebhook(req.body as Buffer, signature);
  res.status(200).json({ received: true });
});

export const easypaisaWebhook = asyncHandler(async (req: Request, res: Response) => {
  const signature = String(req.body?.hashRequest ?? '');
  await paymentsService.handleGenericWebhook('easypaisa', req.body, signature);
  res.status(200).json({ received: true });
});

export const jazzcashWebhook = asyncHandler(async (req: Request, res: Response) => {
  const signature = String(req.body?.pp_SecureHash ?? '');
  await paymentsService.handleGenericWebhook('jazzcash', req.body, signature);
  res.status(200).json({ received: true });
});

export const getPaymentMethods = asyncHandler(async (_req: Request, res: Response) => {
  sendSuccess(
    res,
    [
      { id: 'cod', label: 'Cash on Delivery' },
      { id: 'stripe', label: 'Credit / Debit Card (Stripe)' },
      { id: 'paypal', label: 'PayPal' },
      { id: 'easypaisa', label: 'EasyPaisa' },
      { id: 'jazzcash', label: 'JazzCash' },
    ],
    'Available payment methods retrieved.',
  );
});
