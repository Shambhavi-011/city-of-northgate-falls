import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/public-sans';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { site } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} (demo site)`, template: `%s | ${site.name}` },
  description: `${site.name}: ${site.tagline}.`,
  // Keeps the demo out of public search results without affecting any other crawler.
  other: { googlebot: 'noindex', bingbot: 'noindex' },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-CA">
      <body>
        <Header />
        <main id="content">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
