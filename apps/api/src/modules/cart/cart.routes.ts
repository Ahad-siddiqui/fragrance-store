// cart routes — endpoint definitions only; logic lives in cart.service.ts.
// Public (optionalAuthenticate): works for guests via X-Guest-Id and for
// logged-in users via the access token, on the exact same endpoints.
import { Router } from 'express';
import { optionalAuthenticate, authenticate } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { attachCartOwner } from './cart.middleware';
import { addCartItemSchema, updateCartItemSchema, mergeCartSchema, variantIdParamSchema } from './cart.validation';
import { getCart, addCartItem, updateCartItem, removeCartItem, clearCart, mergeCart } from './cart.controller';

const router = Router();

router.post('/merge', authenticate, validate(mergeCartSchema), mergeCart);

router.use(optionalAuthenticate, attachCartOwner);

router.get('/', getCart);
router.post('/items', validate(addCartItemSchema), addCartItem);
router.patch('/items/:variantId', validate(variantIdParamSchema, 'params'), validate(updateCartItemSchema), updateCartItem);
router.delete('/items/:variantId', validate(variantIdParamSchema, 'params'), removeCartItem);
router.delete('/', clearCart);

export default router;
