// invoices service — lazy invoice generation on first view/download, plus
// the read-model assembly consumed by invoice-pdf.ts. There is no background
// job here on purpose: generation is a cheap, synchronous, idempotent
// operation (find-or-create) triggered directly by the download request.
import { Order, type IOrder } from '../../models';
import { invoicesRepository, findByOrder, nextInvoiceNumber } from './invoices.repository';
import { createCrudService } from '../../utils/crud.service';
import { AppError } from '../../utils/appError';
import type { IInvoice } from '../../models';
import type { InvoicePdfData } from './invoice-pdf';

// Orders that never reached a confirmed state have nothing to invoice yet.
const NOT_ELIGIBLE_STATUSES = new Set(['pending', 'cancelled']);

interface PopulatedOrderUser {
  _id: string;
  name: string;
  email: string;
}

interface PopulatedOrderAddress {
  fullName: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
  phone: string;
}

interface PopulatedOrderVariant {
  _id: string;
  size: string;
  price: number;
  product?: { name: string };
}

interface PopulatedOrder extends Omit<IOrder, 'user' | 'shippingAddress' | 'items'> {
  user: PopulatedOrderUser;
  shippingAddress: PopulatedOrderAddress;
  items: { variant: PopulatedOrderVariant; quantity: number; priceAtPurchase: number }[];
}

async function loadOrderOrThrow(orderId: string): Promise<IOrder> {
  const order = await Order.findById(orderId);
  if (!order) throw new AppError('Order not found', 404, 'NOT_FOUND');
  return order;
}

export const invoicesService = {
  ...createCrudService<IInvoice>(invoicesRepository, {
    resourceName: 'Invoice',
  }),

  async getOrCreateForOrder(orderId: string): Promise<IInvoice> {
    const order = await loadOrderOrThrow(orderId);

    if (NOT_ELIGIBLE_STATUSES.has(order.status)) {
      throw new AppError(
        'An invoice can only be generated once an order has been confirmed.',
        400,
        'INVOICE_NOT_ELIGIBLE',
      );
    }

    const existing = await findByOrder(orderId);
    if (existing) return existing;

    const invoiceNumber = await nextInvoiceNumber();
    return invoicesRepository.create({
      order: order._id,
      invoiceNumber,
      status: 'generated',
    } as Partial<IInvoice>);
  },

  async buildPdfViewModel(orderId: string): Promise<InvoicePdfData> {
    const [order, invoice] = await Promise.all([
      Order.findById(orderId)
        .populate({
          path: 'items.variant',
          select: 'size price product',
          populate: { path: 'product', select: 'name' },
        })
        .populate('shippingAddress')
        .populate('user', 'name email')
        .lean<PopulatedOrder>(),
      findByOrder(orderId),
    ]);

    if (!order) throw new AppError('Order not found', 404, 'NOT_FOUND');
    if (!invoice) throw new AppError('Invoice not found for this order', 404, 'NOT_FOUND');

    const items = order.items.map((item) => {
      const productName = item.variant?.product?.name ?? 'Product';
      const size = item.variant?.size ? ` (${item.variant.size})` : '';
      const lineTotal = item.quantity * item.priceAtPurchase;
      return {
        name: `${productName}${size}`,
        qty: item.quantity,
        unitPrice: item.priceAtPurchase,
        lineTotal,
      };
    });

    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);

    const address = order.shippingAddress;
    const shippingAddress = address
      ? [
          address.line1,
          address.line2,
          [address.city, address.state, address.postalCode].filter(Boolean).join(', '),
          address.country,
          address.phone,
        ].filter((line): line is string => Boolean(line && line.trim().length > 0))
      : [];

    return {
      invoiceNumber: invoice.invoiceNumber,
      date: (invoice as { createdAt?: Date }).createdAt ?? new Date(),
      customer: {
        name: order.user?.name ?? 'Customer',
        email: order.user?.email ?? '',
      },
      shippingAddress,
      items,
      subtotal,
      total: order.total,
    };
  },
};
