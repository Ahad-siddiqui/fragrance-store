// users validation — Zod schemas for the Users module, reused by validate.middleware.ts.
// Covers both the "Customers" screen (role=customer filter) and "User
// Management" screen (staff accounts: super_admin/admin/manager).
import { z } from 'zod';

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[a-z]/, 'Include a lowercase letter')
  .regex(/[A-Z]/, 'Include an uppercase letter')
  .regex(/[0-9]/, 'Include a number');

export const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().optional(),
  role: z.enum(['super_admin', 'admin', 'manager', 'customer']).optional(),
  status: z.enum(['active', 'inactive', 'suspended']).optional(),
});

export const createUserSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email(),
  password: passwordSchema,
  role: z.enum(['super_admin', 'admin', 'manager', 'customer']).default('customer'),
});

export const updateUserSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  email: z.string().trim().toLowerCase().email().optional(),
  status: z.enum(['active', 'inactive', 'suspended']).optional(),
});

export const updateUserRoleSchema = z.object({
  role: z.enum(['super_admin', 'admin', 'manager', 'customer']),
});

export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>;
