// coupons routes — admin coupon management.
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { paginationQuerySchema, idParamSchema } from '../../utils/commonValidation';
import { createCouponSchema, updateCouponSchema, validateCouponSchema } from './coupons.validation';
import { couponsController, validateCoupon } from './coupons.controller';

const router = Router();
const STAFF = ['super_admin', 'admin', 'manager'];
const WRITERS = ['super_admin', 'admin'];

router.use(authenticate);

// Customer-facing: any authenticated user can check a code at checkout.
router.post('/validate', validate(validateCouponSchema), validateCoupon);

router.get('/', authorize(...STAFF), validate(paginationQuerySchema, 'query'), couponsController.list);
router.get('/:id', authorize(...STAFF), validate(idParamSchema, 'params'), couponsController.getById);
router.post('/', authorize(...WRITERS), validate(createCouponSchema), couponsController.create);
router.patch(
  '/:id',
  authorize(...WRITERS),
  validate(idParamSchema, 'params'),
  validate(updateCouponSchema),
  couponsController.update,
);
router.delete('/:id', authorize(...WRITERS), validate(idParamSchema, 'params'), couponsController.remove);

export default router;
