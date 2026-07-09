// Checkout route group layout — see CheckoutLayout for the reasoning behind
// the minimal chrome (no main nav/footer during checkout).
import { CheckoutLayout } from '@/components/layouts/CheckoutLayout';

export default function CheckoutRouteLayout({ children }: { children: React.ReactNode }) {
  return <CheckoutLayout>{children}</CheckoutLayout>;
}
