// roles routes — Role Management. Reads require admin+, mutations are
// restricted to super_admin since roles gate everyone else's access.
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { paginationQuerySchema, idParamSchema } from '../../utils/commonValidation';
import { createRoleSchema, updateRoleSchema } from './roles.validation';
import { rolesController, listPermissions } from './roles.controller';

const router = Router();

router.use(authenticate);

router.get('/permissions', authorize('super_admin', 'admin'), listPermissions);
router.get('/', authorize('super_admin', 'admin'), validate(paginationQuerySchema, 'query'), rolesController.list);
router.get('/:id', authorize('super_admin', 'admin'), validate(idParamSchema, 'params'), rolesController.getById);
router.post('/', authorize('super_admin'), validate(createRoleSchema), rolesController.create);
router.patch(
  '/:id',
  authorize('super_admin'),
  validate(idParamSchema, 'params'),
  validate(updateRoleSchema),
  rolesController.update,
);
router.delete('/:id', authorize('super_admin'), validate(idParamSchema, 'params'), rolesController.remove);

export default router;
