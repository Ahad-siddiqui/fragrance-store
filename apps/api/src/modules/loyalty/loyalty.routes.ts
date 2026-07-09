// loyalty routes — endpoint definitions only; logic lives in loyalty.service.ts.
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { paginationQuerySchema } from '../../utils/commonValidation';
import { adjustLoyaltySchema } from './loyalty.validation';
import { getMyBalance, getMyHistory, adminList, adjust } from './loyalty.controller';

const router = Router();
const STAFF = ['super_admin', 'admin', 'manager'];
const WRITERS = ['super_admin', 'admin'];

router.use(authenticate);

// Customer-facing "my loyalty" — registered before the admin catch-all so
// the literal "me" segment can never be shadowed by an admin route.
router.get('/me/balance', getMyBalance);
router.get('/me/history', validate(paginationQuerySchema, 'query'), getMyHistory);

router.get('/', authorize(...STAFF), validate(paginationQuerySchema, 'query'), adminList);
router.post('/adjust', authorize(...WRITERS), validate(adjustLoyaltySchema), adjust);

export default router;
