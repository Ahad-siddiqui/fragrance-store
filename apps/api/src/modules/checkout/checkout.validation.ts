// checkout validation — Zod schemas for the Checkout module.
import { z } from 'zod';
import { createAddressSchema } from '../addresses/addresses.validation';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

export const placeOrderSchema = z
  .object({
    addressId: objectId.optional(),
    newAddress: createAddressSchema.optional(),
    couponCode: z.string().trim().optional(),
    giftCardCode: z.string().trim().optional(),
    paymentMethod: z.enum(['cod', 'stripe', 'paypal', 'easypaisa', 'jazzcash']),
  })
  .refine((data) => data.addressId || data.newAddress, {
    message: 'Provide an existing addressId or a newAddress',
    path: ['addressId'],
  });

export type PlaceOrderInput = z.infer<typeof placeOrderSchema>;
