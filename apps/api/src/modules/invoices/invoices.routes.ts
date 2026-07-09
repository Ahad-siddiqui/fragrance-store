// invoices routes — endpoint definitions only; logic lives in invoices.service.ts.
// Every route requires authentication. The order-scoped download route is
// open to any authenticated user because ownership is checked inside the
// controller (admin/staff OR the order's owning customer); the list/getById
// admin routes are staff-only.
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { idParamSchema, paginationQuerySchema } from '../../utils/commonValidation';
import { orderIdParamSchema } from './invoices.validation';
import { listAll, getById, downloadForOrder } from './invoices.controller';

const router = Router();
const STAFF = ['super_admin', 'admin', 'manager'];

router.use(authenticate);

// Order-scoped download — registered first; the literal "order" segment
// never conflicts with the admin ":id" route below, but keeping it first
// mirrors the "specific-before-generic" ordering convention used elsewhere
// (see orders.routes.ts's /mine before /:id).
router.get('/order/:orderId/download', validate(orderIdParamSchema, 'params'), downloadForOrder);

router.get('/', authorize(...STAFF), validate(paginationQuerySchema, 'query'), listAll);
router.get('/:id', authorize(...STAFF), validate(idParamSchema, 'params'), getById);

export default router;
