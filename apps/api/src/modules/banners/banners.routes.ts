// banners routes — homepage banners at '/', homepage slider slides nested at '/sliders'.
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { paginationQuerySchema, idParamSchema } from '../../utils/commonValidation';
import {
  createBannerSchema,
  updateBannerSchema,
  createSliderSchema,
  updateSliderSchema,
} from './banners.validation';
import { bannersController, slidersController } from './banners.controller';

const router = Router();
const STAFF = ['super_admin', 'admin', 'manager'];
const WRITERS = ['super_admin', 'admin'];

router.use(authenticate);

// Sliders (nested first so it isn't shadowed by '/:id')
router.get('/sliders', authorize(...STAFF), validate(paginationQuerySchema, 'query'), slidersController.list);
router.get('/sliders/:id', authorize(...STAFF), validate(idParamSchema, 'params'), slidersController.getById);
router.post('/sliders', authorize(...WRITERS), validate(createSliderSchema), slidersController.create);
router.patch(
  '/sliders/:id',
  authorize(...WRITERS),
  validate(idParamSchema, 'params'),
  validate(updateSliderSchema),
  slidersController.update,
);
router.delete('/sliders/:id', authorize(...WRITERS), validate(idParamSchema, 'params'), slidersController.remove);

// Banners
router.get('/', authorize(...STAFF), validate(paginationQuerySchema, 'query'), bannersController.list);
router.get('/:id', authorize(...STAFF), validate(idParamSchema, 'params'), bannersController.getById);
router.post('/', authorize(...WRITERS), validate(createBannerSchema), bannersController.create);
router.patch(
  '/:id',
  authorize(...WRITERS),
  validate(idParamSchema, 'params'),
  validate(updateBannerSchema),
  bannersController.update,
);
router.delete('/:id', authorize(...WRITERS), validate(idParamSchema, 'params'), bannersController.remove);

export default router;
