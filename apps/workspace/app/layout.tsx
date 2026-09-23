import type { Metadata, Viewport } from 'next';
import '../src/index.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: {
    default: 'Cyrenza Workspace',
    template: '%s | Cyrenza Workspace',
  },
  description: 'Cyrenza — the AI platform for commercial real estate. Underwrite deals, abstract leases, and draft investment memos with every figure traced to its source.',
  icons: {
    icon: [{ url: '/cyrenza-logo.svg', type: 'image/svg+xml' }],
    apple: '/cyrenza-logo.svg',
    shortcut: '/cyrenza-logo.svg',
  },
  robots: {
    index: false, // Workspace is behind auth
    follow: false,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5f5f5' },
    { media: '(prefers-color-scheme: dark)', color: '#121212' },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body 
        className="workspace-app font-sans antialiased bg-background text-foreground"
        style={{ margin: 0, padding: 0, minHeight: '100dvh' }}
      >
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
