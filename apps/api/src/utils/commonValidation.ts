// Shared Zod fragments reused across every admin resource module — keeps
// pagination/search/sort and Mongo ObjectId params consistent everywhere.
import { z } from 'zod';

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().optional(),
  sort: z.string().optional(),
});

export type PaginationQuery = z.infer<typeof paginationQuerySchema>;

export const idParamSchema = z.object({
  id: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid id'),
});

export const statusSchema = z.enum(['active', 'inactive']);
