import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { draftMode } from 'next/headers';
import { VisualEditing } from 'next-sanity/visual-editing';
import Link from 'next/link';
import '../src/index.css';
import { CookieConsentProvider } from '@/contexts/CookieConsentContext';
import { CookieConsentBanner } from '@/components/ui/CookieConsentBanner';
import { Analytics } from '@vercel/analytics/react';

const inter = Inter({ subsets: ['latin'] });

// Structured data for sitelinks and search
const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "Cyrenza",
  "alternateName": ["Cyrenza AI", "Cyrenza AI Knowledge Workers"],
  "url": "https://www.cyrenza.com",
  "description": "160 AI Knowledge Workers purpose-built across 8 industries — Finance, Legal, Insurance, Residential Real Estate, Commercial Real Estate, Marketing, Consulting & Business. Specialists that execute complete domain workflows.",
  "publisher": {
    "@type": "Organization",
    "name": "Cyrenza",
    "logo": {
      "@type": "ImageObject",
      "url": "https://www.cyrenza.com/cyrenza-logo-og.png"
    }
  },
  "potentialAction": {
    "@type": "SearchAction",
    "target": {
      "@type": "EntryPoint",
      "urlTemplate": "https://www.cyrenza.com/search?q={search_term_string}"
    },
    "query-input": "required name=search_term_string"
  }
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Cyrenza",
  "legalName": "Cyrenza Inc.",
  "url": "https://www.cyrenza.com",
  "logo": "https://www.cyrenza.com/cyrenza-logo-og.png",
  "description": "160 AI Knowledge Workers purpose-built across 8 industries: Finance, Legal, Insurance, Residential Real Estate, Commercial Real Estate, Marketing, Consulting & Business — specialists that execute complete domain workflows.",
  "foundingDate": "2024",
  "sameAs": [
    "https://twitter.com/CyrenzaAI",
    "https://linkedin.com/company/cyrenza"
  ]
};

// Navigation schema helps Google understand site structure for sitelinks
const siteNavigationSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  "itemListElement": [
    {
      "@type": "SiteNavigationElement",
      "position": 1,
      "name": "Solutions",
      "description": "AI Knowledge Workers for every industry",
      "url": "https://www.cyrenza.com/solutions"
    },
    {
      "@type": "SiteNavigationElement",
      "position": 2,
      "name": "Finance",
      "description": "Prepare and review financial reports, internal documentation, and analysis",
      "url": "https://www.cyrenza.com/solutions/finance"
    },
    {
      "@type": "SiteNavigationElement",
      "position": 3,
      "name": "Legal",
      "description": "Support regulatory text analysis, compliance documentation, and contract review",
      "url": "https://www.cyrenza.com/solutions/legal"
    },
    {
      "@type": "SiteNavigationElement",
      "position": 4,
      "name": "Marketing",
      "description": "Applied use across marketing functions including market research and content",
      "url": "https://www.cyrenza.com/solutions/marketing"
    },
    {
      "@type": "SiteNavigationElement",
      "position": 5,
      "name": "Insurance",
      "description": "Review claims documentation, extract relevant information, and assess coverage",
      "url": "https://www.cyrenza.com/solutions/insurance"
    },
    {
      "@type": "SiteNavigationElement",
      "position": 6,
      "name": "Consulting",
      "description": "An intelligence layer that supports consultants throughout the engagement lifecycle",
      "url": "https://www.cyrenza.com/solutions/consulting"
    },
    {
      "@type": "SiteNavigationElement",
      "position": 7,
      "name": "Real Estate",
      "description": "AI support for residential and commercial real estate operations",
      "url": "https://www.cyrenza.com/solutions/residential-real-estate"
    },
    {
      "@type": "SiteNavigationElement",
      "position": 8,
      "name": "Meet AI Employees",
      "description": "Meet our 160 specialized AI Knowledge Workers",
      "url": "https://www.cyrenza.com/meet-ai-employees"
    }
  ]
};

export const metadata: Metadata = {
  title: {
    default: 'Cyrenza',
    template: 'Cyrenza - %s',
  },
  description: '160 AI Knowledge Workers purpose-built across 8 industries — Finance, Legal, Insurance, Real Estate, Commercial Real Estate, Marketing, Consulting & Business. Not chatbots — specialists that execute complete domain workflows.',
  keywords: 'vertical AI, industry-specific AI, AI Knowledge Workers, AI for finance, AI for legal, AI for real estate, AI for insurance, AI for marketing, AI for consulting, AI for business, purpose-built AI, domain-specific AI',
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
    title: 'Cyrenza — 160 AI Knowledge Workers Across 8 Industries',
    description: '160 AI Knowledge Workers purpose-built for Finance, Legal, Insurance, Real Estate, Commercial Real Estate, Marketing, Consulting & Business. Specialists that execute complete domain workflows.',
    url: 'https://www.cyrenza.com',
    siteName: 'Cyrenza',
    images: [
      {
        url: 'https://www.cyrenza.com/cyrenza-logo-og.png',
        width: 768,
        height: 768,
        alt: 'Cyrenza — 160 AI Knowledge Workers Across 8 Industries',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cyrenza — 160 AI Knowledge Workers Across 8 Industries',
    description: '160 AI Knowledge Workers purpose-built for Finance, Legal, Insurance, Real Estate, Commercial Real Estate, Marketing, Consulting & Business. Specialists that execute complete domain workflows.',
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

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isEnabled: isDraftMode } = await draftMode();
  return (
    <html lang="en" suppressHydrationWarning style={{ overscrollBehavior: 'none' }}>
      <head>
        {/* Structured Data for Sitelinks */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteNavigationSchema) }}
        />
        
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
      <body className={inter.className} style={{ background: 'white', margin: 0, padding: 0, minHeight: '100vh', overscrollBehavior: 'none' }}>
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
        <Analytics />
      </body>
    </html>
  );
}
