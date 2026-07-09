// reviews routes — admin review moderation queue.
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { idParamSchema } from '../../utils/commonValidation';
import { reviewsListQuerySchema, updateReviewStatusSchema, createReviewSchema } from './reviews.validation';
import { listReviews, updateReviewStatus, removeReview, createReview } from './reviews.controller';

const router = Router();
const STAFF = ['super_admin', 'admin', 'manager'];
const WRITERS = ['super_admin', 'admin'];

router.use(authenticate);

// Customer-facing: any authenticated user can submit a review for a
// delivered order's product (verified-purchase check happens in the service).
router.post('/', validate(createReviewSchema), createReview);

router.get('/', authorize(...STAFF), validate(reviewsListQuerySchema, 'query'), listReviews);
router.patch(
  '/:id/status',
  authorize(...WRITERS),
  validate(idParamSchema, 'params'),
  validate(updateReviewStatusSchema),
  updateReviewStatus,
);
router.delete('/:id', authorize(...WRITERS), validate(idParamSchema, 'params'), removeReview);

export default router;
