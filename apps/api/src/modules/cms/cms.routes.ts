// cms routes — admin-managed static pages (about, terms, privacy, etc.).
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { paginationQuerySchema, idParamSchema } from '../../utils/commonValidation';
import { createCmsPageSchema, updateCmsPageSchema } from './cms.validation';
import { cmsController } from './cms.controller';

const router = Router();
const STAFF = ['super_admin', 'admin', 'manager'];
const WRITERS = ['super_admin', 'admin'];

router.use(authenticate);

router.get('/', authorize(...STAFF), validate(paginationQuerySchema, 'query'), cmsController.list);
router.get('/:id', authorize(...STAFF), validate(idParamSchema, 'params'), cmsController.getById);
router.post('/', authorize(...WRITERS), validate(createCmsPageSchema), cmsController.create);
router.patch(
  '/:id',
  authorize(...WRITERS),
  validate(idParamSchema, 'params'),
  validate(updateCmsPageSchema),
  cmsController.update,
);
router.delete('/:id', authorize(...WRITERS), validate(idParamSchema, 'params'), cmsController.remove);

export default router;
