// contact routes — public submission endpoint plus admin triage endpoints.
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { publicLimiter } from '../../middlewares/rateLimiter.middleware';
import { paginationQuerySchema, idParamSchema } from '../../utils/commonValidation';
import { createContactMessageSchema, updateContactMessageStatusSchema } from './contact.validation';
import { contactController, submitMessage } from './contact.controller';

const router = Router();
const STAFF = ['super_admin', 'admin', 'manager'];

router.post('/', publicLimiter, validate(createContactMessageSchema), submitMessage);

router.get('/', authenticate, authorize(...STAFF), validate(paginationQuerySchema, 'query'), contactController.list);
router.get('/:id', authenticate, authorize(...STAFF), validate(idParamSchema, 'params'), contactController.getById);
router.patch(
  '/:id',
  authenticate,
  authorize(...STAFF),
  validate(idParamSchema, 'params'),
  validate(updateContactMessageStatusSchema),
  contactController.update,
);
router.delete('/:id', authenticate, authorize(...STAFF), validate(idParamSchema, 'params'), contactController.remove);

export default router;
