// addresses routes — every authenticated user (any role) manages their own
// addresses; there is no admin listing of all addresses.
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { idParamSchema } from '../../utils/commonValidation';
import { createAddressSchema, updateAddressSchema } from './addresses.validation';
import { listAddresses, getAddress, createAddress, updateAddress, removeAddress } from './addresses.controller';

const router = Router();

router.use(authenticate);

router.get('/', listAddresses);
router.get('/:id', validate(idParamSchema, 'params'), getAddress);
router.post('/', validate(createAddressSchema), createAddress);
router.patch('/:id', validate(idParamSchema, 'params'), validate(updateAddressSchema), updateAddress);
router.delete('/:id', validate(idParamSchema, 'params'), removeAddress);

export default router;
