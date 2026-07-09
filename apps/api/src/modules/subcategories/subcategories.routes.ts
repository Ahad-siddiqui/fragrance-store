// subcategories routes — admin CRUD plus a public by-category listing route
// (used by the storefront filter sidebar without requiring authentication).
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { paginationQuerySchema, idParamSchema } from '../../utils/commonValidation';
import { createSubcategorySchema, updateSubcategorySchema } from './subcategories.validation';
import { subcategoriesController, listByCategory } from './subcategories.controller';

const router = Router();
const STAFF = ['super_admin', 'admin', 'manager'];
const WRITERS = ['super_admin', 'admin'];

router.get('/by-category/:categoryId', listByCategory);

router.use(authenticate);

router.get('/', authorize(...STAFF), validate(paginationQuerySchema, 'query'), subcategoriesController.list);
router.get('/:id', authorize(...STAFF), validate(idParamSchema, 'params'), subcategoriesController.getById);
router.post('/', authorize(...WRITERS), validate(createSubcategorySchema), subcategoriesController.create);
router.patch(
  '/:id',
  authorize(...WRITERS),
  validate(idParamSchema, 'params'),
  validate(updateSubcategorySchema),
  subcategoriesController.update,
);
router.delete('/:id', authorize(...WRITERS), validate(idParamSchema, 'params'), subcategoriesController.remove);

export default router;
