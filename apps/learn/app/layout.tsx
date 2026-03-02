import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '@/index.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Learn Cyrenza - Master AI Knowledge Workers',
  description: 'Learn how to leverage Cyrenza AI Knowledge Workers for your business. Tutorials, guides, and best practices.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <link rel="icon" href="https://www.cyrenza.com/favicon.ico" />
      </head>
      <body className={`${inter.className} bg-white antialiased`} style={{ background: 'white', margin: 0, padding: 0, minHeight: '100vh', overscrollBehavior: 'none' }}>
        {children}
      </body>
    </html>
  );
}
