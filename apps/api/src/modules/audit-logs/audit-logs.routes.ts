// audit-logs routes — endpoint definitions only; logic lives in audit-logs.service.ts.
// Read-only admin trail viewer, restricted to super_admin/admin only (not
// manager) since audit entries can expose sensitive before/after state for
// privileged actions across the platform.
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { idParamSchema } from '../../utils/commonValidation';
import { auditLogQuerySchema } from './audit-logs.validation';
import { auditLogsController } from './audit-logs.controller';

const router = Router();

router.use(authenticate, authorize('super_admin', 'admin'));

router.get('/', validate(auditLogQuerySchema, 'query'), auditLogsController.list);
router.get('/:id', validate(idParamSchema, 'params'), auditLogsController.getById);

export default router;
