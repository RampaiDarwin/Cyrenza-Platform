import type { Metadata, Viewport } from 'next';
import { draftMode } from 'next/headers';
import { VisualEditing } from 'next-sanity/visual-editing';
import Link from 'next/link';
import '@fontsource-variable/libre-franklin/wght.css';
import '@fontsource-variable/libre-franklin/wght-italic.css';
import '@fontsource-variable/geist-mono/wght.css';
import '@fontsource-variable/geist-mono/wght-italic.css';
import '../src/index.css';

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "Cyrenza",
  "url": "https://www.cyrenza.com",
  "description": "Cyrenza is building a professional work system that connects commercial real estate instructions, evidence, analysis, review, and decisions.",
  "publisher": {
    "@type": "Organization",
    "name": "Cyrenza",
    "logo": {
      "@type": "ImageObject",
      "url": "https://www.cyrenza.com/cyrenza-logo-og.png"
    }
  }
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Cyrenza",
  "legalName": "Cyrenza, Inc.",
  "url": "https://www.cyrenza.com",
  "logo": "https://www.cyrenza.com/cyrenza-logo-og.png",
  "description": "Cyrenza is building a professional work system for commercial real estate firms.",
  "sameAs": ["https://linkedin.com/company/cyrenza-ai"]
};

export const metadata: Metadata = {
  title: {
    default: 'Cyrenza | Professional work for commercial real estate',
    template: 'Cyrenza | %s',
  },
  description: 'Cyrenza is building a professional work system that connects commercial real estate instructions, evidence, analysis, review, and decisions.',
  keywords: 'Cyrenza, commercial real estate professional work, CRE technology, source-connected analysis, professional review',
  authors: [{ name: 'Cyrenza, Inc.' }],
  creator: 'Cyrenza, Inc.',
  publisher: 'Cyrenza, Inc.',
  metadataBase: new URL('https://www.cyrenza.com'),
  
  // PWA Manifest
  manifest: '/manifest.json',
  
  // Site category
  category: 'Commercial Real Estate',
  
  // Search engine verification
  verification: {
    google: 'jPXN-T1WZNVhKbWPDfcup91C3W5KOU_yGClxjJMKKUI',
  },
  
  // Language/region alternates
  alternates: {
    canonical: 'https://www.cyrenza.com',
    languages: {
      'en-US': 'https://www.cyrenza.com',
      // Add more languages when you expand internationally
      // 'es': 'https://www.cyrenza.com/es',
      // 'fr': 'https://www.cyrenza.com/fr',
    },
  },
  
  // Icons - SVG preferred for crisp display at all sizes
  icons: {
    icon: [
      { url: '/cyrenza-favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    shortcut: '/cyrenza-favicon.svg',
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  
  // Application name for mobile
  applicationName: 'Cyrenza',
  
  // Apple-specific
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Cyrenza',
  },
  
  // Format detection
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  
  openGraph: {
    title: 'Cyrenza | Professional work for commercial real estate',
    description: 'Cyrenza is building a professional work system that connects commercial real estate instructions, evidence, analysis, review, and decisions.',
    url: 'https://www.cyrenza.com',
    siteName: 'Cyrenza',
    images: [
      {
        url: 'https://www.cyrenza.com/cyrenza-logo-og.png',
        width: 768,
        height: 768,
        alt: 'Cyrenza',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cyrenza | Professional work for commercial real estate',
    description: 'Cyrenza is building a professional work system that connects commercial real estate instructions, evidence, analysis, review, and decisions.',
    images: ['https://www.cyrenza.com/cyrenza-logo-og.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isEnabled: isDraftMode } = await draftMode();
  return (
    <html lang="en" suppressHydrationWarning style={{ overscrollBehavior: 'none' }}>
      <head>
        {/* Structured company data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
      </head>
      <body className="font-sans" style={{ background: 'white', margin: 0, padding: 0, minHeight: '100vh', overscrollBehavior: 'none' }}>
        {children}
        {isDraftMode && (
          <>
            <VisualEditing />
            <div className="fixed bottom-4 right-4 z-50 flex items-center gap-3 rounded-full bg-black px-4 py-2 text-xs text-white shadow-lg">
              <span>Draft mode</span>
              <Link href="/api/draft-mode/disable" className="underline">
                Exit
              </Link>
            </div>
          </>
        )}
      </body>
    </html>
  );
}
