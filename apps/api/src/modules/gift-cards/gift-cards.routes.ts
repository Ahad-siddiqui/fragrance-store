// gift-cards routes — endpoint definitions only; logic lives in gift-cards.service.ts
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { publicLimiter } from '../../middlewares/rateLimiter.middleware';
import { paginationQuerySchema, idParamSchema } from '../../utils/commonValidation';
import { checkBalanceSchema, issueGiftCardSchema } from './gift-cards.validation';
import {
  adminDeactivate,
  adminGetById,
  adminIssue,
  adminList,
  adminRemove,
  checkBalance,
} from './gift-cards.controller';

const router = Router();
const STAFF = ['super_admin', 'admin', 'manager'];
const WRITERS = ['super_admin', 'admin'];

// Public: anyone can check a gift card's balance by code. Rate-limited to
// blunt code enumeration/brute force since no authentication is required.
router.post('/check-balance', publicLimiter, validate(checkBalanceSchema), checkBalance);

router.use(authenticate);

router.get('/', authorize(...STAFF), validate(paginationQuerySchema, 'query'), adminList);
router.get('/:id', authorize(...STAFF), validate(idParamSchema, 'params'), adminGetById);
router.post('/', authorize(...WRITERS), validate(issueGiftCardSchema), adminIssue);
router.patch('/:id/deactivate', authorize(...WRITERS), validate(idParamSchema, 'params'), adminDeactivate);
router.delete('/:id', authorize(...WRITERS), validate(idParamSchema, 'params'), adminRemove);

export default router;
