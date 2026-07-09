// roles validation — Zod schemas for the Role Management module.
import { z } from 'zod';
import { AVAILABLE_PERMISSIONS } from '../../config/permissions';

export const createRoleSchema = z.object({
  name: z.string().trim().min(2).max(50),
  permissions: z.array(z.enum(AVAILABLE_PERMISSIONS)).default([]),
});

export const updateRoleSchema = z.object({
  name: z.string().trim().min(2).max(50).optional(),
  permissions: z.array(z.enum(AVAILABLE_PERMISSIONS)).optional(),
  status: z.enum(['active', 'inactive']).optional(),
});

export type CreateRoleInput = z.infer<typeof createRoleSchema>;
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;
