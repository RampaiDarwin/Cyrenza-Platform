import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '../src/index.css';
import { Providers } from '@/components/Providers';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Cyrenza Admin Panel',
  description: 'Admin dashboard for managing the Cyrenza platform',
  icons: {
    icon: '/cyrenza-favicon.svg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
