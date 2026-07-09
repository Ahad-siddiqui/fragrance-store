// Invoice model — generated invoice metadata + PDF URL.
import { Schema, model, type Document } from 'mongoose';

export interface IInvoice extends Document {
  order: Schema.Types.ObjectId;
  invoiceNumber: string;
  pdfUrl: string;
  status: 'generated' | 'sent';
}

const invoiceSchema = new Schema<IInvoice>(
  {
    order: { type: Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    invoiceNumber: { type: String, required: true, unique: true },
    pdfUrl: { type: String, default: '' },
    status: { type: String, enum: ['generated', 'sent'], default: 'generated' },
  },
  { timestamps: true },
);

export const Invoice = model<IInvoice>('Invoice', invoiceSchema);
