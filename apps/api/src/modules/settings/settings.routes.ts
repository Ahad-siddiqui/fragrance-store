// settings routes — store-wide configuration, admin-only.
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { updateSettingsSchema } from './settings.validation';
import { getSettings, updateSettings } from './settings.controller';

const router = Router();

router.use(authenticate);

router.get('/', authorize('super_admin', 'admin', 'manager'), getSettings);
router.patch('/', authorize('super_admin', 'admin'), validate(updateSettingsSchema), updateSettings);

export default router;
