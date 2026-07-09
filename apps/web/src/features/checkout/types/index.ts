// Checkout feature types.
import type { Address } from '@/features/addresses/types';

export type PaymentMethod = 'cod' | 'stripe' | 'paypal' | 'easypaisa' | 'jazzcash';

export interface PlaceOrderInput {
  addressId?: string;
  newAddress?: Omit<Address, '_id' | 'isDefault'> & { isDefault?: boolean };
  couponCode?: string;
  paymentMethod: PaymentMethod;
}

export interface OrderPricing {
  subtotal: number;
  discount: number;
  tax: number;
  shipping: number;
  total: number;
}

export interface PlaceOrderResult {
  order: { _id: string; orderNumber: string; status: string; total: number };
  pricing: OrderPricing;
  payment: {
    provider: PaymentMethod;
    status: string;
    clientSecret?: string;
    redirectUrl?: string;
  };
}
