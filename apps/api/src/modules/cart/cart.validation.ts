// cart validation — Zod schemas for the Cart module.
import { z } from 'zod';

export const addCartItemSchema = z.object({
  variantId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid variant id'),
  quantity: z.coerce.number().int().min(1).max(20).default(1),
});

export const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().min(0).max(20),
});

export const mergeCartSchema = z.object({
  guestId: z.string().trim().min(1, 'guestId is required'),
});

export const variantIdParamSchema = z.object({
  variantId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid variant id'),
});

export type AddCartItemInput = z.infer<typeof addCartItemSchema>;
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>;
export type MergeCartInput = z.infer<typeof mergeCartSchema>;
