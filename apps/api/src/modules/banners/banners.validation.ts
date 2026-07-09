// banners validation — Zod schemas for the Banners/Sliders module.
import { z } from 'zod';

export const createBannerSchema = z.object({
  title: z.string().trim().min(1).max(200),
  imageUrl: z.string().url('A valid image URL is required'),
  linkUrl: z.string().url().optional(),
});

export const updateBannerSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  imageUrl: z.string().url().optional(),
  linkUrl: z.string().url().optional(),
  status: z.enum(['active', 'inactive']).optional(),
});

export const createSliderSchema = z.object({
  title: z.string().trim().min(1).max(200),
  imageUrl: z.string().url('A valid image URL is required'),
  order: z.coerce.number().int().min(0).default(0),
});

export const updateSliderSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  imageUrl: z.string().url().optional(),
  order: z.coerce.number().int().min(0).optional(),
  status: z.enum(['active', 'inactive']).optional(),
});

export type CreateBannerInput = z.infer<typeof createBannerSchema>;
export type UpdateBannerInput = z.infer<typeof updateBannerSchema>;
export type CreateSliderInput = z.infer<typeof createSliderSchema>;
export type UpdateSliderInput = z.infer<typeof updateSliderSchema>;
