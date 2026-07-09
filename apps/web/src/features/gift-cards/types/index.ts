// Gift cards feature types.
export type GiftCardStatus = 'active' | 'redeemed' | 'expired';

export interface GiftCard {
  _id: string;
  code: string;
  initialBalance: number;
  currentBalance: number;
  expiresAt?: string;
  status: GiftCardStatus;
  createdAt: string;
  updatedAt: string;
}

export interface IssueGiftCardInput {
  initialBalance: number;
  expiresAt?: string;
}

export interface GiftCardBalance {
  code: string;
  currentBalance: number;
  status: GiftCardStatus;
  expiresAt?: string;
}
