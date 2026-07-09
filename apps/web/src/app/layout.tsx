import type { Metadata } from 'next';
import { Inter, Cormorant_Garamond } from 'next/font/google';
import './globals.css';
import { QueryProvider } from '@/contexts/QueryProvider';
import { Toaster } from '@/components/shared/Toaster';
import { siteConfig } from '@/config/site';

// Root layout — wraps every route. QueryProvider composes TanStack Query +
// the silent-session-restore AuthProvider; next/font self-hosts both
// typefaces at build time (no runtime Google Fonts request, no layout
// shift) and exposes them as the --font-sans/--font-serif CSS variables
// tailwind.config.ts already wires up.
const fontSans = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const fontSerif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-serif',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteConfig.name} — Luxury Fragrances`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  openGraph: {
    type: 'website',
    siteName: siteConfig.name,
    title: `${siteConfig.name} — Luxury Fragrances`,
    description: siteConfig.description,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${siteConfig.name} — Luxury Fragrances`,
    description: siteConfig.description,
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${fontSans.variable} ${fontSerif.variable}`}>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <QueryProvider>
          {children}
          <Toaster />
        </QueryProvider>
      </body>
    </html>
  );
}
