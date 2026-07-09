// cart controller — parses req/res, delegates to cart.service.ts. Owner
// resolution happens in cart.middleware.ts (attachCartOwner) before these
// handlers run, so every handler can trust req.cartOwner is populated.
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { AppError } from '../../utils/appError';
import { cartService } from './cart.service';

function requireOwner(req: Request) {
  if (!req.cartOwner) throw new AppError('Cart owner could not be resolved', 400, 'CART_OWNER_REQUIRED');
  return req.cartOwner;
}

export const getCart = asyncHandler(async (req: Request, res: Response) => {
  const cart = await cartService.getCart(requireOwner(req));
  sendSuccess(res, cart, 'Cart retrieved.');
});

export const addCartItem = asyncHandler(async (req: Request, res: Response) => {
  const cart = await cartService.addItem(requireOwner(req), req.body.variantId, req.body.quantity);
  sendSuccess(res, cart, 'Item added to cart.', 201);
});

export const updateCartItem = asyncHandler(async (req: Request, res: Response) => {
  const cart = await cartService.updateItem(requireOwner(req), req.params.variantId, req.body.quantity);
  sendSuccess(res, cart, 'Cart updated.');
});

export const removeCartItem = asyncHandler(async (req: Request, res: Response) => {
  const cart = await cartService.removeItem(requireOwner(req), req.params.variantId);
  sendSuccess(res, cart, 'Item removed from cart.');
});

export const clearCart = asyncHandler(async (req: Request, res: Response) => {
  const cart = await cartService.clear(requireOwner(req));
  sendSuccess(res, cart, 'Cart cleared.');
});

export const mergeCart = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
  const cart = await cartService.merge(req.user.id, req.body.guestId);
  sendSuccess(res, cart, 'Cart merged.');
});
