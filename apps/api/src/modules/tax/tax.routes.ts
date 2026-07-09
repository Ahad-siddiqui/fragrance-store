// tax routes — endpoint definitions only; logic lives in tax.service.ts
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { publicLimiter } from '../../middlewares/rateLimiter.middleware';
import { paginationQuerySchema, idParamSchema } from '../../utils/commonValidation';
import { createTaxRuleSchema, updateTaxRuleSchema, taxQuoteQuerySchema } from './tax.validation';
import { taxRulesController, quote } from './tax.controller';

const router = Router();
const STAFF = ['super_admin', 'admin', 'manager'];
const WRITERS = ['super_admin', 'admin'];

// Guests need tax quotes during checkout preview before they have an
// account/session, so this stays public (rate-limited) and ahead of the
// authenticate gate below.
router.get('/quote', publicLimiter, validate(taxQuoteQuerySchema, 'query'), quote);

router.use(authenticate);

router.get('/', authorize(...STAFF), validate(paginationQuerySchema, 'query'), taxRulesController.list);
router.get('/:id', authorize(...STAFF), validate(idParamSchema, 'params'), taxRulesController.getById);
router.post('/', authorize(...WRITERS), validate(createTaxRuleSchema), taxRulesController.create);
router.patch(
  '/:id',
  authorize(...WRITERS),
  validate(idParamSchema, 'params'),
  validate(updateTaxRuleSchema),
  taxRulesController.update,
);
router.delete('/:id', authorize(...WRITERS), validate(idParamSchema, 'params'), taxRulesController.remove);

export default router;
