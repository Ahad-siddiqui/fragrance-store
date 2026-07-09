// brands routes — admin-managed catalog data. Read is available to any
// authenticated staff role; write is restricted to admin+.
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { paginationQuerySchema, idParamSchema } from '../../utils/commonValidation';
import { createBrandSchema, updateBrandSchema } from './brands.validation';
import { brandsController } from './brands.controller';

const router = Router();
const STAFF = ['super_admin', 'admin', 'manager'];
const WRITERS = ['super_admin', 'admin'];

router.use(authenticate);

router.get('/', authorize(...STAFF), validate(paginationQuerySchema, 'query'), brandsController.list);
router.get('/:id', authorize(...STAFF), validate(idParamSchema, 'params'), brandsController.getById);
router.post('/', authorize(...WRITERS), validate(createBrandSchema), brandsController.create);
router.patch(
  '/:id',
  authorize(...WRITERS),
  validate(idParamSchema, 'params'),
  validate(updateBrandSchema),
  brandsController.update,
);
router.delete('/:id', authorize(...WRITERS), validate(idParamSchema, 'params'), brandsController.remove);

export default router;
