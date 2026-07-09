// Shared constants (roles, permissions, order statuses, payment providers)
// so both apps reference the same string literals instead of duplicating them.
export const ROLES = ['super_admin', 'admin', 'manager', 'customer'] as const;
export const ORDER_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as const;
export const PAYMENT_PROVIDERS = ['stripe', 'paypal', 'easypaisa', 'jazzcash', 'cod'] as const;
