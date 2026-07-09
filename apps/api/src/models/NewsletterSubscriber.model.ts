// NewsletterSubscriber model — email list with subscription status.
import { Schema, model, type Document } from 'mongoose';

export interface INewsletterSubscriber extends Document {
  email: string;
  status: 'subscribed' | 'unsubscribed';
}

const newsletterSubscriberSchema = new Schema<INewsletterSubscriber>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    status: { type: String, enum: ['subscribed', 'unsubscribed'], default: 'subscribed' },
  },
  { timestamps: true },
);

export const NewsletterSubscriber = model<INewsletterSubscriber>(
  'NewsletterSubscriber',
  newsletterSubscriberSchema,
);
