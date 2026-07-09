// inventory validation — Zod schemas for the Inventory module.
import { z } from 'zod';
import { paginationQuerySchema } from '../../utils/commonValidation';

export const inventoryListQuerySchema = paginationQuerySchema.extend({
  lowStock: z.coerce.boolean().optional(),
  threshold: z.coerce.number().int().min(0).default(10),
});

export const adjustInventorySchema = z.object({
  quantity: z.coerce.number().int().min(0, 'Quantity cannot be negative'),
});

export type InventoryListQuery = z.infer<typeof inventoryListQuerySchema>;
export type AdjustInventoryInput = z.infer<typeof adjustInventorySchema>;
