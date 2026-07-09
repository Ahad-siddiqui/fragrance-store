// Shared type for resolving "who owns this cart" across the module —
// exactly one of userId/guestId is set, never both, never neither (enforced
// by cart.middleware.ts before a controller ever runs).
export interface CartOwner {
  userId?: string;
  guestId?: string;
}
