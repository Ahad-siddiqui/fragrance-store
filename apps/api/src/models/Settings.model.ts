// Settings model — a singleton document (one row) holding store-wide
// configuration surfaced in the admin Settings screen.
import { Schema, model, type Document } from 'mongoose';

export interface ISettings extends Document {
  storeName: string;
  storeEmail: string;
  storePhone?: string;
  currency: string;
  defaultTaxPercentage: number;
  maintenanceMode: boolean;
  seoDefaultTitle?: string;
  seoDefaultDescription?: string;
  socialLinks: { platform: string; url: string }[];
}

const settingsSchema = new Schema<ISettings>(
  {
    storeName: { type: String, required: true, default: 'Maison' },
    storeEmail: { type: String, required: true, default: 'support@maison.com' },
    storePhone: { type: String },
    currency: { type: String, default: 'USD' },
    defaultTaxPercentage: { type: Number, default: 0 },
    maintenanceMode: { type: Boolean, default: false },
    seoDefaultTitle: { type: String },
    seoDefaultDescription: { type: String },
    socialLinks: { type: [{ platform: String, url: String, _id: false }], default: [] },
  },
  { timestamps: true },
);

export const Settings = model<ISettings>('Settings', settingsSchema);
