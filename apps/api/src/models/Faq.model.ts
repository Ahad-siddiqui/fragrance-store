// Faq model — question/answer pairs, optionally grouped by category.
import { Schema, model, type Document } from 'mongoose';

export interface IFaq extends Document {
  question: string;
  answer: string;
  category?: string;
  status: 'active' | 'inactive';
}

const faqSchema = new Schema<IFaq>(
  {
    question: { type: String, required: true },
    answer: { type: String, required: true },
    category: { type: String },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true },
);

export const Faq = model<IFaq>('Faq', faqSchema);
