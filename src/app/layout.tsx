import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

import { SiteHeader } from '@/components/SiteHeader';

import './globals.css';

export const metadata: Metadata = {
  title: { default: 'RxVerify: check a medicine with NAFDAC', template: '%s · RxVerify' },
  description:
    'Check whether a medicine is registered with NAFDAC by reading the registration number off its pack.',
  icons: { icon: '/favicon.png' },
};

export const viewport: Viewport = {
  themeColor: '#0b6e4f',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col">
        <SiteHeader />
        <main className="mx-auto w-full max-w-xl flex-1 space-y-4 px-5 py-6 sm:py-10">
          {children}
        </main>
        <footer className="text-muted mx-auto w-full max-w-xl px-5 pb-8 text-center text-sm">
          Not medical advice. Not affiliated with NAFDAC. Photos are read in your browser and never
          uploaded.
        </footer>
      </body>
    </html>
  );
}
