// categories routes — admin-managed catalog taxonomy.
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { paginationQuerySchema, idParamSchema } from '../../utils/commonValidation';
import { createCategorySchema, updateCategorySchema } from './categories.validation';
import { categoriesController, getCategoryTree } from './categories.controller';

const router = Router();
const STAFF = ['super_admin', 'admin', 'manager'];
const WRITERS = ['super_admin', 'admin'];

router.use(authenticate);

router.get('/tree', authorize(...STAFF), getCategoryTree);
router.get('/', authorize(...STAFF), validate(paginationQuerySchema, 'query'), categoriesController.list);
router.get('/:id', authorize(...STAFF), validate(idParamSchema, 'params'), categoriesController.getById);
router.post('/', authorize(...WRITERS), validate(createCategorySchema), categoriesController.create);
router.patch(
  '/:id',
  authorize(...WRITERS),
  validate(idParamSchema, 'params'),
  validate(updateCategorySchema),
  categoriesController.update,
);
router.delete('/:id', authorize(...WRITERS), validate(idParamSchema, 'params'), categoriesController.remove);

export default router;
