// BlogPost model — CMS blog content.
import { Schema, model, type Document } from 'mongoose';

export interface IBlogPost extends Document {
  title: string;
  slug: string;
  content: string;
  author: Schema.Types.ObjectId;
  status: 'draft' | 'published' | 'archived';
}

const blogPostSchema = new Schema<IBlogPost>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    content: { type: String, default: '' },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft' },
  },
  { timestamps: true },
);

export const BlogPost = model<IBlogPost>('BlogPost', blogPostSchema);
