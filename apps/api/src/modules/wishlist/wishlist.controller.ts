// wishlist controller — parses req/res, delegates to wishlist.service.ts.
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { AppError } from '../../utils/appError';
import { wishlistService } from './wishlist.service';

function requireUserId(req: Request): string {
  if (!req.user) throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
  return req.user.id;
}

export const getWishlist = asyncHandler(async (req: Request, res: Response) => {
  const wishlist = await wishlistService.get(requireUserId(req));
  sendSuccess(res, wishlist, 'Wishlist retrieved.');
});

export const addWishlistItem = asyncHandler(async (req: Request, res: Response) => {
  const wishlist = await wishlistService.add(requireUserId(req), req.body.productId);
  sendSuccess(res, wishlist, 'Added to wishlist.', 201);
});

export const removeWishlistItem = asyncHandler(async (req: Request, res: Response) => {
  const wishlist = await wishlistService.remove(requireUserId(req), req.params.productId);
  sendSuccess(res, wishlist, 'Removed from wishlist.');
});
