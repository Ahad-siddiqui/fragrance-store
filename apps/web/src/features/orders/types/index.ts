// Orders feature types — the customer's own order history/detail (distinct
// from the admin Orders module).
export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderListItem {
  _id: string;
  orderNumber: string;
  total: number;
  status: OrderStatus;
  createdAt: string;
  items: { variant: { product?: { name: string; images: string[] } } }[];
}

export interface OrderDetailItem {
  variant: {
    _id: string;
    sku: string;
    size: string;
    product?: { _id: string; name: string; slug: string; images: string[] };
  };
  quantity: number;
  priceAtPurchase: number;
}

export interface OrderDetail {
  _id: string;
  orderNumber: string;
  status: OrderStatus;
  total: number;
  createdAt: string;
  items: OrderDetailItem[];
  shippingAddress?: {
    fullName: string;
    line1: string;
    line2?: string;
    city: string;
    state?: string;
    postalCode: string;
    country: string;
    phone: string;
  };
}
