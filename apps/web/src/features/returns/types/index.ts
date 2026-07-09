// Returns & Refunds feature types — shared between the customer "my returns"
// view and the admin returns management table.
export type ReturnStatus = 'requested' | 'approved' | 'rejected' | 'completed';
export type RefundStatus = 'pending' | 'processed' | 'failed';

export interface ReturnOrderRef {
  _id: string;
  orderNumber: string;
  total: number;
  status: string;
}

export interface ReturnUserRef {
  _id: string;
  name: string;
  email: string;
}

// The admin list/detail endpoints populate order + user; the "mine" endpoint
// populates order only (the customer already knows who they are). Both are
// optional so the same type covers plain-ObjectId edge cases too.
export interface ReturnRequest {
  _id: string;
  order: ReturnOrderRef | string;
  user?: ReturnUserRef | string;
  reason: string;
  status: ReturnStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Refund {
  _id: string;
  return: string;
  payment: string;
  amount: number;
  status: RefundStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReturnPayload {
  orderId: string;
  reason: string;
}

export interface DecideReturnPayload {
  id: string;
  status: 'approved' | 'rejected';
}
