// Marketing layout — wraps Navbar/Footer for public-facing pages.
import { MainLayout } from '@/components/layouts/MainLayout';

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return <MainLayout>{children}</MainLayout>;
}
