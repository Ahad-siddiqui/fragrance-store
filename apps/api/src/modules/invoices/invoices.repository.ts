// invoices repository — Mongoose queries for the Invoices module.
import { Invoice, Counter, type IInvoice } from '../../models';
import { createCrudRepository } from '../../utils/crud.repository';

export const invoicesRepository = createCrudRepository<IInvoice>(Invoice, ['invoiceNumber']);

export function findByOrder(orderId: string) {
  return Invoice.findOne({ order: orderId });
}

// Atomically increments the shared 'invoice' counter and formats the result
// as INV-<year>-<seq zero-padded to 6 digits>, e.g. INV-2026-000123.
export async function nextInvoiceNumber(): Promise<string> {
  const counter = await Counter.findOneAndUpdate(
    { key: 'invoice' },
    { $inc: { seq: 1 } },
    { upsert: true, new: true },
  );
  const year = new Date().getFullYear();
  const seq = String(counter.seq).padStart(6, '0');
  return `INV-${year}-${seq}`;
}
