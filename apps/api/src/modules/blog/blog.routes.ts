// blog routes — admin-managed blog content.
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { paginationQuerySchema, idParamSchema } from '../../utils/commonValidation';
import { createBlogPostSchema, updateBlogPostSchema } from './blog.validation';
import { blogController } from './blog.controller';

const router = Router();
const STAFF = ['super_admin', 'admin', 'manager'];
const WRITERS = ['super_admin', 'admin'];

router.use(authenticate);

router.get('/', authorize(...STAFF), validate(paginationQuerySchema, 'query'), blogController.list);
router.get('/:id', authorize(...STAFF), validate(idParamSchema, 'params'), blogController.getById);
router.post('/', authorize(...WRITERS), validate(createBlogPostSchema), blogController.create);
router.patch(
  '/:id',
  authorize(...WRITERS),
  validate(idParamSchema, 'params'),
  validate(updateBlogPostSchema),
  blogController.update,
);
router.delete('/:id', authorize(...WRITERS), validate(idParamSchema, 'params'), blogController.remove);

export default router;
