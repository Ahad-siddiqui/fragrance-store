// Wishlist model — embedded product references per user.
import { Schema, model, type Document } from 'mongoose';

export interface IWishlist extends Document {
  user: Schema.Types.ObjectId;
  products: Schema.Types.ObjectId[];
  status: 'active';
}

const wishlistSchema = new Schema<IWishlist>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    products: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    status: { type: String, enum: ['active'], default: 'active' },
  },
  { timestamps: true },
);

export const Wishlist = model<IWishlist>('Wishlist', wishlistSchema);
