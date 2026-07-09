// settings validation — Zod schema for the singleton Settings document.
import { z } from 'zod';

export const updateSettingsSchema = z.object({
  storeName: z.string().trim().min(1).max(200).optional(),
  storeEmail: z.string().trim().toLowerCase().email().optional(),
  storePhone: z.string().trim().max(30).optional(),
  currency: z.string().trim().length(3).optional(),
  defaultTaxPercentage: z.coerce.number().min(0).max(100).optional(),
  maintenanceMode: z.coerce.boolean().optional(),
  seoDefaultTitle: z.string().trim().max(200).optional(),
  seoDefaultDescription: z.string().trim().max(500).optional(),
  socialLinks: z.array(z.object({ platform: z.string(), url: z.string().url() })).optional(),
});

export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;
