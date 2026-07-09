// checkout routes — endpoint definitions only; logic lives in checkout.service.ts.
// Requires authentication: guest checkout is out of scope for this build
// (guests can browse and hold a cart, but must sign in to place an order).
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { placeOrderSchema } from './checkout.validation';
import { placeOrder } from './checkout.controller';

const router = Router();

router.use(authenticate);
router.post('/', validate(placeOrderSchema), placeOrder);

export default router;
