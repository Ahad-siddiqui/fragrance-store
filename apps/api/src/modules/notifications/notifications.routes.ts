// notifications routes — endpoint definitions only; logic lives in notifications.service.ts
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { idParamSchema, paginationQuerySchema } from '../../utils/commonValidation';
import { myNotificationsQuerySchema, sendNotificationSchema } from './notifications.validation';
import {
  list,
  getById,
  remove,
  send,
  getMine,
  getUnreadCount,
  patchRead,
  patchReadAll,
} from './notifications.controller';

const router = Router();
const STAFF = ['super_admin', 'admin', 'manager'];
const WRITERS = ['super_admin', 'admin'];

router.use(authenticate);

// Customer-facing "my notifications" — registered before the /:id admin
// route so the literal "me..." segments can never be shadowed by the
// :id param match (mirrors orders.routes.ts's "/mine" placement).
router.get('/me', validate(myNotificationsQuerySchema, 'query'), getMine);
router.get('/me/unread-count', getUnreadCount);
router.patch('/me/:id/read', validate(idParamSchema, 'params'), patchRead);
router.patch('/me/read-all', patchReadAll);

router.get('/', authorize(...STAFF), validate(paginationQuerySchema, 'query'), list);
router.get('/:id', authorize(...STAFF), validate(idParamSchema, 'params'), getById);
router.post('/send', authorize(...WRITERS), validate(sendNotificationSchema), send);
router.delete('/:id', authorize(...WRITERS), validate(idParamSchema, 'params'), remove);

export default router;
