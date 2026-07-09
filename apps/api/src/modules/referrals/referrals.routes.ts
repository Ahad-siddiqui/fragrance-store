// referrals routes — endpoint definitions only; logic lives in referrals.service.ts
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { paginationQuerySchema, idParamSchema } from '../../utils/commonValidation';
import { redeemReferralSchema } from './referrals.validation';
import { referralsController } from './referrals.controller';

const router = Router();
const STAFF = ['super_admin', 'admin', 'manager'];

// Referrals require a logged-in user on both sides — redemption is meant
// for a freshly-registered, now-logged-in user, not anonymous
// signup-time redemption.
router.use(authenticate);

// Customer-facing "my referrals" endpoints — registered before the admin
// `/:id` route so `/me/...` is never swallowed by the id param matcher.
router.get('/me/code', referralsController.getMyCode);
router.get('/me/history', validate(paginationQuerySchema, 'query'), referralsController.getMyHistory);
router.post('/redeem', validate(redeemReferralSchema), referralsController.redeem);

// Admin (staff) read-only listing — referrals are only ever created via redeem.
router.get('/', authorize(...STAFF), validate(paginationQuerySchema, 'query'), referralsController.adminList);
router.get(
  '/:id',
  authorize(...STAFF),
  validate(idParamSchema, 'params'),
  referralsController.adminGetById,
);

export default router;
