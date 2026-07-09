// analytics routes — backs the Dashboard, Analytics, and Reports screens.
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { dateRangeQuerySchema } from './analytics.validation';
import { getDashboard, getSalesReport, getInventoryReport } from './analytics.controller';

const router = Router();
const STAFF = ['super_admin', 'admin', 'manager'];

router.use(authenticate);

router.get('/dashboard', authorize(...STAFF), getDashboard);
router.get('/reports/sales', authorize(...STAFF), validate(dateRangeQuerySchema, 'query'), getSalesReport);
router.get('/reports/inventory', authorize(...STAFF), getInventoryReport);

export default router;
