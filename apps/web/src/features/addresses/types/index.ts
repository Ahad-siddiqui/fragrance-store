// Addresses feature types — mirrors the Address model on the API.
export interface Address {
  _id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export type CreateAddressInput = Omit<Address, '_id'>;
export type UpdateAddressInput = Partial<CreateAddressInput>;
