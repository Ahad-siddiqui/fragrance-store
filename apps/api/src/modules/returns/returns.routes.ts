// returns routes — endpoint definitions only; logic lives in returns.service.ts
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { paginationQuerySchema, idParamSchema } from '../../utils/commonValidation';
import { createReturnSchema, updateReturnStatusSchema } from './returns.validation';
import { create, mine, adminList, getById, decide } from './returns.controller';

const router = Router();
const STAFF = ['super_admin', 'admin', 'manager'];
const WRITERS = ['super_admin', 'admin'];

router.use(authenticate);

// Customer-facing — registered before the /:id admin route so the literal
// "mine" segment can never be shadowed by the :id param match.
router.post('/', validate(createReturnSchema), create);
router.get('/mine', validate(paginationQuerySchema, 'query'), mine);

// Admin — read is available to any staff role, decisions are writer-only.
router.get('/', authorize(...STAFF), validate(paginationQuerySchema, 'query'), adminList);
router.get('/:id', authorize(...STAFF), validate(idParamSchema, 'params'), getById);
router.patch(
  '/:id/decision',
  authorize(...WRITERS),
  validate(idParamSchema, 'params'),
  validate(updateReturnStatusSchema),
  decide,
);

export default router;
