// Client-generated identifier for an anonymous shopping cart. Sent as the
// X-Guest-Id header on every /cart request made while signed out; merged
// into the user's cart on login (see features/cart/hooks -> useCartMergeOnLogin)
// and discarded afterwards.
const GUEST_ID_KEY = 'maison_guest_id';

export function getGuestId(): string {
  if (typeof window === 'undefined') return '';
  let id = window.localStorage.getItem(GUEST_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    window.localStorage.setItem(GUEST_ID_KEY, id);
  }
  return id;
}

export function peekGuestId(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(GUEST_ID_KEY);
}

export function clearGuestId() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(GUEST_ID_KEY);
}
