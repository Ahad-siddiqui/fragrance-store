// Shop layout — product listing/detail/search pages share the same
// Navbar/Footer chrome as marketing pages.
import { MainLayout } from '@/components/layouts/MainLayout';

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return <MainLayout>{children}</MainLayout>;
}
