// invoices validation — Zod schemas for the Invoices module. Invoices are
// never user-submitted (they're system-generated from an order), so the only
// shape worth validating is the route params — reuse the shared id/order-id
// param schemas rather than inventing bespoke ones.
import { z } from 'zod';

export const orderIdParamSchema = z.object({
  orderId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid order id'),
});

export type OrderIdParam = z.infer<typeof orderIdParamSchema>;
