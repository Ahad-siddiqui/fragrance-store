// ContactMessage model — public "Contact Us" form submissions, triaged by admins.
import { Schema, model, type Document } from 'mongoose';

export interface IContactMessage extends Document {
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'responded';
}

const contactMessageSchema = new Schema<IContactMessage>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true, index: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: ['new', 'read', 'responded'], default: 'new', index: true },
  },
  { timestamps: true },
);

export const ContactMessage = model<IContactMessage>('ContactMessage', contactMessageSchema);
