import type { Metadata } from 'next';
import '@/index.css';

export const metadata: Metadata = {
  title: 'Cyrenza Admin',
  description: 'Cyrenza Platform Administration Console',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className="font-sans antialiased bg-background text-foreground"
        style={{ margin: 0, padding: 0, minHeight: '100dvh' }}
      >
        {children}
      </body>
    </html>
  );
}
