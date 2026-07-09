// refunds routes — endpoint definitions only; logic lives in refunds.service.ts
// Admin-only, read-only: refunds are created exclusively by the returns
// approval flow, never through a direct write endpoint.
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { paginationQuerySchema, idParamSchema } from '../../utils/commonValidation';
import { refundsController } from './refunds.controller';

const router = Router();
const STAFF = ['super_admin', 'admin', 'manager'];

router.use(authenticate);

router.get('/', authorize(...STAFF), validate(paginationQuerySchema, 'query'), refundsController.list);
router.get('/:id', authorize(...STAFF), validate(idParamSchema, 'params'), refundsController.getById);

export default router;
