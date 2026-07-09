// orders routes — admin order management. orders.service.ts + checkout
// (not yet built) are the only writers of order documents; this module only
// reads and transitions status.
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { idParamSchema } from '../../utils/commonValidation';
import { ordersListQuerySchema, updateOrderStatusSchema } from './orders.validation';
import { listOrders, getOrderById, updateOrderStatus, listMyOrders, getMyOrderById } from './orders.controller';

const router = Router();
const STAFF = ['super_admin', 'admin', 'manager'];
const WRITERS = ['super_admin', 'admin'];

router.use(authenticate);

// Customer-facing "my orders" — registered before the /:id staff route so
// the literal "mine" segment can never be shadowed by the :id param match.
router.get('/mine', listMyOrders);
router.get('/mine/:id', validate(idParamSchema, 'params'), getMyOrderById);

router.get('/', authorize(...STAFF), validate(ordersListQuerySchema, 'query'), listOrders);
router.get('/:id', authorize(...STAFF), validate(idParamSchema, 'params'), getOrderById);
router.patch(
  '/:id/status',
  authorize(...WRITERS),
  validate(idParamSchema, 'params'),
  validate(updateOrderStatusSchema),
  updateOrderStatus,
);

export default router;
