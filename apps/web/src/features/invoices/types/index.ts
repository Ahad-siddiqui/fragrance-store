// Invoices feature types — admin-listed invoice metadata. The PDF itself is
// never modeled on the frontend; it's streamed straight to a file download.
export type InvoiceStatus = 'generated' | 'sent';

export interface Invoice {
  _id: string;
  order: string;
  invoiceNumber: string;
  status: InvoiceStatus;
  createdAt: string;
}
