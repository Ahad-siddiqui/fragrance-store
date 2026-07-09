// CmsPage model — static page content (about, terms, privacy policy).
import { Schema, model, type Document } from 'mongoose';

export interface ICmsPage extends Document {
  title: string;
  slug: string;
  content: string;
  status: 'draft' | 'published';
}

const cmsPageSchema = new Schema<ICmsPage>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    content: { type: String, default: '' },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
  },
  { timestamps: true },
);

export const CmsPage = model<ICmsPage>('CmsPage', cmsPageSchema);
