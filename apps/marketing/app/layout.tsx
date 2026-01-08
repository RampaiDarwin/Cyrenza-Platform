import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '../src/index.css';
import { CookieConsentProvider } from '@/contexts/CookieConsentContext';
import { CookieConsentBanner } from '@/components/ui/CookieConsentBanner';
import { Analytics } from '@vercel/analytics/react';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Cyrenza - AI Employee Platform | 80 Specialized AI Knowledge Workers',
  description: 'Deploy 80 specialized AI employees across Finance, Legal, Real Estate, Marketing, Insurance & Consulting. Transform your business with AI knowledge workers that work 24/7.',
  keywords: 'AI employees, AI knowledge workers, specialized AI workforce, business automation, digital transformation',
  authors: [{ name: 'Cyrenza Inc.' }],
  creator: 'Cyrenza Inc.',
  publisher: 'Cyrenza Inc.',
  metadataBase: new URL('https://cyrenza.com'),
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/cyrenza-favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: '/cyrenza-logo-og.png',
    shortcut: '/cyrenza-favicon.svg',
  },
  openGraph: {
    title: 'Cyrenza - AI Employee Platform | 80 Specialized AI Knowledge Workers',
    description: 'Deploy 80 specialized AI employees across Finance, Legal, Real Estate, Marketing, Insurance & Consulting.',
    url: 'https://cyrenza.com',
    siteName: 'Cyrenza',
    images: [
      {
        url: 'https://cyrenza.com/cyrenza-logo-og.png',
        width: 768,
        height: 768,
        alt: 'Cyrenza - AI Employee Platform',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cyrenza - AI Employee Platform | 80 Specialized AI Knowledge Workers',
    description: 'Deploy 80 specialized AI employees across Finance, Legal, Real Estate, Marketing, Insurance & Consulting.',
    images: ['https://cyrenza.com/cyrenza-logo-og.png'],
    creator: '@CyrenzaAI',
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
