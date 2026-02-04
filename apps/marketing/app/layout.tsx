import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '../src/index.css';
import { CookieConsentProvider } from '@/contexts/CookieConsentContext';
import { CookieConsentBanner } from '@/components/ui/CookieConsentBanner';
import { Analytics } from '@vercel/analytics/react';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: {
    default: 'Cyrenza',
    template: 'Cyrenza - %s',
  },
  description: 'Deploy 80 specialized AI Knowledge Workers across Finance, Legal, Real Estate, Marketing, Insurance & Consulting. Transform your business with AI Knowledge Workers that work 24/7.',
  keywords: 'AI Knowledge Workers, AI workforce, specialized AI, business automation, digital transformation',
  authors: [{ name: 'Cyrenza Inc.' }],
  creator: 'Cyrenza Inc.',
  publisher: 'Cyrenza Inc.',
  metadataBase: new URL('https://www.cyrenza.com'),
  
  // PWA Manifest
  manifest: '/manifest.json',
  
  // Site category
  category: 'AI, Technology, Business Software',
  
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
  
  // Icons
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/cyrenza-favicon.svg', type: 'image/svg+xml' },
    ],
    shortcut: '/favicon.ico',
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  
  // Application name for mobile
  applicationName: 'Cyrenza',
  
  // Theme color for browser chrome
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
  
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
    title: 'Cyrenza - AI Knowledge Worker Platform',
    description: 'Deploy 80 specialized AI Knowledge Workers across Finance, Legal, Real Estate, Marketing, Insurance & Consulting.',
    url: 'https://www.cyrenza.com',
    siteName: 'Cyrenza',
    images: [
      {
        url: 'https://www.cyrenza.com/cyrenza-logo-og.png',
        width: 768,
        height: 768,
        alt: 'Cyrenza - AI Knowledge Worker Platform',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cyrenza - AI Knowledge Worker Platform',
    description: 'Deploy 80 specialized AI Knowledge Workers across Finance, Legal, Real Estate, Marketing, Insurance & Consulting.',
    images: ['https://www.cyrenza.com/cyrenza-logo-og.png'],
    creator: '@CyrenzaAI',
    site: '@CyrenzaAI',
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Google Analytics 4 - gtag.js */}
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-TRNCCS6QN6" />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-TRNCCS6QN6');`,
          }}
        />
        {/* GTM */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-PNV8FRNR');`,
          }}
        />
      </head>
      <body className={inter.className} style={{ background: 'white', margin: 0, padding: 0, minHeight: '100vh' }}>
        {/* GTM noscript */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-PNV8FRNR"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        
        <CookieConsentProvider>
          {children}
          <CookieConsentBanner />
        </CookieConsentProvider>
        <Analytics />
      </body>
    </html>
  );
}
