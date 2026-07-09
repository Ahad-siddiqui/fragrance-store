// Reviews feature types.
export interface CreateReviewInput {
  productId: string;
  rating: number;
  comment?: string;
}

export interface Review {
  _id: string;
  rating: number;
  comment: string;
  status: 'pending' | 'approved' | 'rejected';
}
