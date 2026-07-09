// variants routes — nested under /products/:productId/variants (mounted by
// products.routes.ts), hence mergeParams: true.
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { idParamSchema } from '../../utils/commonValidation';
import { createVariantSchema, updateVariantSchema } from './variants.validation';
import { listVariants, createVariant, updateVariant, removeVariant } from './variants.controller';

const router = Router({ mergeParams: true });
const STAFF = ['super_admin', 'admin', 'manager'];
const WRITERS = ['super_admin', 'admin'];

router.use(authenticate);

router.get('/', authorize(...STAFF), listVariants);
router.post('/', authorize(...WRITERS), validate(createVariantSchema), createVariant);
router.patch(
  '/:id',
  authorize(...WRITERS),
  validate(idParamSchema, 'params'),
  validate(updateVariantSchema),
  updateVariant,
);
router.delete('/:id', authorize(...WRITERS), validate(idParamSchema, 'params'), removeVariant);

export default router;
