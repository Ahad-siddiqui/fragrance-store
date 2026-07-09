// faqs routes — admin-managed FAQ entries. Public reads are served through
// the catalog module (GET /api/v1/storefront/faqs), not here.
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { paginationQuerySchema, idParamSchema } from '../../utils/commonValidation';
import { createFaqSchema, updateFaqSchema } from './faqs.validation';
import { faqsController } from './faqs.controller';

const router = Router();
const STAFF = ['super_admin', 'admin', 'manager'];
const WRITERS = ['super_admin', 'admin'];

router.use(authenticate);

router.get('/', authorize(...STAFF), validate(paginationQuerySchema, 'query'), faqsController.list);
router.get('/:id', authorize(...STAFF), validate(idParamSchema, 'params'), faqsController.getById);
router.post('/', authorize(...WRITERS), validate(createFaqSchema), faqsController.create);
router.patch(
  '/:id',
  authorize(...WRITERS),
  validate(idParamSchema, 'params'),
  validate(updateFaqSchema),
  faqsController.update,
);
router.delete('/:id', authorize(...WRITERS), validate(idParamSchema, 'params'), faqsController.remove);

export default router;
