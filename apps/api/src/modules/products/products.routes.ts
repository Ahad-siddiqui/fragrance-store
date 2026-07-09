// products routes — endpoint definitions only; logic lives in products.service.ts.
// Nests the variants sub-resource at /:productId/variants.
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { paginationQuerySchema, idParamSchema } from '../../utils/commonValidation';
import { createProductSchema, updateProductSchema } from './products.validation';
import { productsController } from './products.controller';
import variantsRouter from '../variants/variants.routes';

const router = Router();
const STAFF = ['super_admin', 'admin', 'manager'];
const WRITERS = ['super_admin', 'admin'];

router.use(authenticate);

router.use('/:productId/variants', variantsRouter);

router.get('/', authorize(...STAFF), validate(paginationQuerySchema, 'query'), productsController.list);
router.get('/:id', authorize(...STAFF), validate(idParamSchema, 'params'), productsController.getById);
router.post('/', authorize(...WRITERS), validate(createProductSchema), productsController.create);
router.patch(
  '/:id',
  authorize(...WRITERS),
  validate(idParamSchema, 'params'),
  validate(updateProductSchema),
  productsController.update,
);
router.delete('/:id', authorize(...WRITERS), validate(idParamSchema, 'params'), productsController.remove);

export default router;
