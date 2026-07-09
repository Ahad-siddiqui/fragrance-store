// Loyalty feature types — the customer's own points balance/history
// (distinct from the admin Loyalty module's populated transaction rows).
export type LoyaltyTransactionType = 'earned' | 'redeemed' | 'expired';
export type LoyaltyTransactionStatus = 'active' | 'reversed';

export interface LoyaltyBalance {
  balance: number;
}

export interface LoyaltyTransaction {
  _id: string;
  points: number;
  type: LoyaltyTransactionType;
  status: LoyaltyTransactionStatus;
  order?: string;
  createdAt: string;
}
