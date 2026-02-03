import type { Metadata } from 'next';
import '@/index.css';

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
        <link rel="icon" href="https://cyrenza.com/favicon.ico" />
      </head>
      <body className="bg-white antialiased">
        {children}
      </body>
    </html>
  );
}
