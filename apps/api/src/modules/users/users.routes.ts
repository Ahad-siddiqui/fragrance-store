// users routes — backs both the Customers screen (?role=customer) and User
// Management screen (staff roles). Every route requires authentication;
// mutations additionally require an elevated role.
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { idParamSchema } from '../../utils/commonValidation';
import {
  listUsersQuerySchema,
  createUserSchema,
  updateUserSchema,
  updateUserRoleSchema,
} from './users.validation';
import { listUsers, getUserById, createUser, updateUser, updateUserRole } from './users.controller';

const router = Router();
const STAFF = ['super_admin', 'admin'];

router.use(authenticate);

router.get('/', authorize(...STAFF), validate(listUsersQuerySchema, 'query'), listUsers);
router.get('/:id', authorize(...STAFF), validate(idParamSchema, 'params'), getUserById);
router.post('/', authorize('super_admin'), validate(createUserSchema), createUser);
router.patch(
  '/:id',
  authorize(...STAFF),
  validate(idParamSchema, 'params'),
  validate(updateUserSchema),
  updateUser,
);
router.patch(
  '/:id/role',
  authorize('super_admin'),
  validate(idParamSchema, 'params'),
  validate(updateUserRoleSchema),
  updateUserRole,
);

export default router;
