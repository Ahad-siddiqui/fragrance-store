// analytics validation — Zod schemas for the Analytics module (report filters/date ranges).
import { z } from 'zod';

export const dateRangeQuerySchema = z.object({
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  days: z.coerce.number().int().min(1).max(365).default(30),
});

export type DateRangeQuery = z.infer<typeof dateRangeQuerySchema>;
