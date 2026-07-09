// audit-logs validation — Zod schema for the read-only Audit Logs list query.
import { z } from 'zod';
import { paginationQuerySchema } from '../../utils/commonValidation';

export const auditLogQuerySchema = paginationQuerySchema.extend({
  actor: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid actor id')
    .optional(),
  action: z.string().trim().min(1).max(100).optional(),
  targetType: z.string().trim().min(1).max(100).optional(),
});

export type AuditLogQuery = z.infer<typeof auditLogQuerySchema>;
