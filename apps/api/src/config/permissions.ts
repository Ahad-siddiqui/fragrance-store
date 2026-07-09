// Canonical permission list backing Role Management. Roles store a subset
// of these strings; can() middleware (rbac.middleware.ts) checks membership.
export const AVAILABLE_PERMISSIONS = [
  'products:read',
  'products:write',
  'categories:read',
  'categories:write',
  'brands:read',
  'brands:write',
  'orders:read',
  'orders:write',
  'customers:read',
  'customers:write',
  'inventory:read',
  'inventory:write',
  'coupons:read',
  'coupons:write',
  'cms:read',
  'cms:write',
  'blog:read',
  'blog:write',
  'reviews:read',
  'reviews:write',
  'reports:read',
  'settings:read',
  'settings:write',
  'users:read',
  'users:write',
  'roles:read',
  'roles:write',
] as const;

export type Permission = (typeof AVAILABLE_PERMISSIONS)[number];
