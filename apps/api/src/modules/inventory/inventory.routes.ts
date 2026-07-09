// inventory routes — admin stock management.
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { idParamSchema } from '../../utils/commonValidation';
import { inventoryListQuerySchema, adjustInventorySchema } from './inventory.validation';
import { listInventory, adjustInventory } from './inventory.controller';

const router = Router();
const STAFF = ['super_admin', 'admin', 'manager'];
const WRITERS = ['super_admin', 'admin', 'manager'];

router.use(authenticate);

router.get('/', authorize(...STAFF), validate(inventoryListQuerySchema, 'query'), listInventory);
router.patch(
  '/:id',
  authorize(...WRITERS),
  validate(idParamSchema, 'params'),
  validate(adjustInventorySchema),
  adjustInventory,
);

export default router;
