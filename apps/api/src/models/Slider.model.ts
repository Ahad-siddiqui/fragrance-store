// Slider model — ordered homepage hero slides.
import { Schema, model, type Document } from 'mongoose';

export interface ISlider extends Document {
  title: string;
  imageUrl: string;
  order: number;
  status: 'active' | 'inactive';
}

const sliderSchema = new Schema<ISlider>(
  {
    title: { type: String, required: true },
    imageUrl: { type: String, required: true },
    order: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true },
);

export const Slider = model<ISlider>('Slider', sliderSchema);
