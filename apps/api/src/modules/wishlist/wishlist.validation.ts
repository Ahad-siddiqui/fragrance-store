// wishlist validation — Zod schemas for the Wishlist module.
import { z } from 'zod';

export const addWishlistItemSchema = z.object({
  productId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid product id'),
});

export const productIdParamSchema = z.object({
  productId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid product id'),
});

export type AddWishlistItemInput = z.infer<typeof addWishlistItemSchema>;
