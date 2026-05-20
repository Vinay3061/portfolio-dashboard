import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'Portfolio Dashboard — Live NSE/BSE Tracker',
  description:
    'Dynamic portfolio dashboard displaying real-time stock prices (CMP), P/E ratios, EPS, and gain/loss analysis for NSE and BSE holdings.',
  keywords: 'portfolio, stocks, NSE, BSE, CMP, investment, dashboard, India',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
