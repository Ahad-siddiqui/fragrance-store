// payments routes — endpoint definitions + gateway webhook endpoints; logic
// lives in payments.service.ts. The Stripe webhook path is intentionally
// NOT mounted here with the raw-body parser — see app.ts, which registers
// `POST /api/v1/payments/webhook/stripe` with `express.raw()` before the
// global `express.json()` middleware, then delegates to `stripeWebhook`.
import { Router } from 'express';
import { easypaisaWebhook, jazzcashWebhook, getPaymentMethods } from './payments.controller';

const router = Router();

router.get('/methods', getPaymentMethods);
router.post('/webhook/easypaisa', easypaisaWebhook);
router.post('/webhook/jazzcash', jazzcashWebhook);

export default router;
