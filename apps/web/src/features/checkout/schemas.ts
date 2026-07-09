// Checkout feature Zod schema — a discriminated union so the form only
// requires address fields when the customer is entering a brand-new
// address, and only requires `addressId` when reusing a saved one. Mirrors
// apps/api/src/modules/checkout/checkout.validation.ts.
import { z } from 'zod';

const paymentMethodSchema = z.enum(['cod', 'stripe', 'paypal', 'easypaisa', 'jazzcash']);

const addressFieldsSchema = {
  fullName: z.string().trim().min(2, 'Full name is required').max(100),
  phone: z.string().trim().min(6, 'Phone number is required').max(20),
  line1: z.string().trim().min(1, 'Address line 1 is required').max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(1, 'City is required').max(100),
  state: z.string().trim().max(100).optional(),
  postalCode: z.string().trim().min(1, 'Postal code is required').max(20),
  country: z.string().trim().min(1, 'Country is required').max(100),
};

export const checkoutSchema = z.discriminatedUnion('addressMode', [
  z.object({
    addressMode: z.literal('existing'),
    addressId: z.string().min(1, 'Select a shipping address'),
    couponCode: z.string().trim().optional(),
    paymentMethod: paymentMethodSchema,
  }),
  z.object({
    addressMode: z.literal('new'),
    ...addressFieldsSchema,
    couponCode: z.string().trim().optional(),
    paymentMethod: paymentMethodSchema,
  }),
]);

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;
