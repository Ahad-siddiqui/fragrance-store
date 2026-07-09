// wishlist routes — endpoint definitions only; logic lives in wishlist.service.ts.
// Every route requires authentication — no guest wishlist support.
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { addWishlistItemSchema, productIdParamSchema } from './wishlist.validation';
import { getWishlist, addWishlistItem, removeWishlistItem } from './wishlist.controller';

const router = Router();

router.use(authenticate);

router.get('/', getWishlist);
router.post('/items', validate(addWishlistItemSchema), addWishlistItem);
router.delete('/items/:productId', validate(productIdParamSchema, 'params'), removeWishlistItem);

export default router;
