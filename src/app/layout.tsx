// ===========================================
// Root Layout
// ===========================================

import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { Providers } from '@/providers';
import './globals.css';
import '@/styles/animations.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: 'ORION HEALTH & WELLNESS | Role-Based Management Platform',
    template: '%s | ORION HEALTH & WELLNESS | Role-Based Management Platform',
  },
  description:
    'A production-grade SaaS dashboard with role-based access control, advanced analytics, vendor management, and reconciliation tools.',
  keywords: [
    'ORION HEALTH & WELLNESS',
    'SaaS platform',
    'analytics',
    'vendor management',
    'reconciliation',
  ],
  authors: [{ name: 'Enterprise Team' }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
