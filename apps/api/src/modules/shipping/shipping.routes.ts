// shipping routes — endpoint definitions only; logic lives in shipping.service.ts
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { publicLimiter } from '../../middlewares/rateLimiter.middleware';
import { paginationQuerySchema, idParamSchema } from '../../utils/commonValidation';
import {
  createZoneSchema,
  updateZoneSchema,
  createMethodSchema,
  updateMethodSchema,
  shippingQuoteQuerySchema,
  zoneIdParamSchema,
} from './shipping.validation';
import { zonesController, methodsController, listMethodsForZone, quote } from './shipping.controller';

const router = Router();
const STAFF = ['super_admin', 'admin', 'manager'];
const WRITERS = ['super_admin', 'admin'];

// Guests need shipping quotes during checkout preview before they have an
// account/session, so this stays public (rate-limited) and ahead of the
// authenticate gate below.
router.get('/quote', publicLimiter, validate(shippingQuoteQuerySchema, 'query'), quote);

router.use(authenticate);

router.get('/zones', authorize(...STAFF), validate(paginationQuerySchema, 'query'), zonesController.list);
router.get('/zones/:id', authorize(...STAFF), validate(idParamSchema, 'params'), zonesController.getById);
router.post('/zones', authorize(...WRITERS), validate(createZoneSchema), zonesController.create);
router.patch(
  '/zones/:id',
  authorize(...WRITERS),
  validate(idParamSchema, 'params'),
  validate(updateZoneSchema),
  zonesController.update,
);
router.delete('/zones/:id', authorize(...WRITERS), validate(idParamSchema, 'params'), zonesController.remove);

router.get(
  '/zones/:zoneId/methods',
  authorize(...STAFF),
  validate(zoneIdParamSchema, 'params'),
  listMethodsForZone,
);

router.get('/methods', authorize(...STAFF), validate(paginationQuerySchema, 'query'), methodsController.list);
router.get('/methods/:id', authorize(...STAFF), validate(idParamSchema, 'params'), methodsController.getById);
router.post('/methods', authorize(...WRITERS), validate(createMethodSchema), methodsController.create);
router.patch(
  '/methods/:id',
  authorize(...WRITERS),
  validate(idParamSchema, 'params'),
  validate(updateMethodSchema),
  methodsController.update,
);
router.delete('/methods/:id', authorize(...WRITERS), validate(idParamSchema, 'params'), methodsController.remove);

export default router;
