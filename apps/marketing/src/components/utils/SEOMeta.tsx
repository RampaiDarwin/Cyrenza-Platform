import React, { useEffect } from 'react';

interface SEOMetaProps {
  title: string;
  description?: string;
  keywords?: string;
  canonical?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogUrl?: string;
  twitterCard?: 'summary' | 'summary_large_image' | 'app' | 'player';
  noIndex?: boolean;
  structuredData?: object;
}

export const SEOMeta: React.FC<SEOMetaProps> = ({
  title,
  description = 'Transform your business with AI employees that work 24/7. Experience the future of work with Cyrenza.',
  keywords = 'AI employees, artificial intelligence, workforce automation, business AI, digital workers',
  canonical,
  ogTitle,
  ogDescription,
  ogImage = '/favicon.svg',
  ogUrl,
  twitterCard = 'summary_large_image',
  noIndex = false,
  structuredData,
}) => {
  const siteTitle = 'Cyrenza - AI-Powered Workforce Platform';
  const fullTitle = title.includes('Cyrenza') ? title : `${title} | ${siteTitle}`;

  useEffect(() => {
    // Update document title
    document.title = fullTitle;

    // Helper function to update or create meta tags
    const updateMetaTag = (name: string, content: string, attribute: 'name' | 'property' = 'name') => {
      let meta = document.querySelector(`meta[${attribute}="${name}"]`) as HTMLMetaElement;
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attribute, name);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    // Update basic meta tags
    updateMetaTag('description', description);
    updateMetaTag('keywords', keywords);
    updateMetaTag('robots', noIndex ? 'noindex, nofollow' : 'index, follow');

    // Update Open Graph tags
    updateMetaTag('og:type', 'website', 'property');
    updateMetaTag('og:title', ogTitle || fullTitle, 'property');
    updateMetaTag('og:description', ogDescription || description, 'property');
    updateMetaTag('og:image', ogImage, 'property');
    updateMetaTag('og:site_name', 'Cyrenza', 'property');
    
    if (ogUrl) {
      updateMetaTag('og:url', ogUrl, 'property');
    }

    // Update Twitter Card tags
    updateMetaTag('twitter:card', twitterCard);
    updateMetaTag('twitter:title', ogTitle || fullTitle);
    updateMetaTag('twitter:description', ogDescription || description);
    updateMetaTag('twitter:image', ogImage);

    // Update canonical link
    if (canonical) {
      let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
      if (!canonicalLink) {
        canonicalLink = document.createElement('link');
        canonicalLink.rel = 'canonical';
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.href = canonical;
    }

    // Add structured data
    if (structuredData) {
      let structuredDataScript = document.querySelector('#structured-data') as HTMLScriptElement;
      if (!structuredDataScript) {
        structuredDataScript = document.createElement('script');
        structuredDataScript.id = 'structured-data';
        structuredDataScript.type = 'application/ld+json';
        document.head.appendChild(structuredDataScript);
      }
      structuredDataScript.textContent = JSON.stringify(structuredData);
    }

    // Cleanup function
    return () => {
      // Reset title to default when component unmounts
      document.title = siteTitle;
    };
  }, [
    fullTitle,
    description,
    keywords,
    canonical,
    ogTitle,
    ogDescription,
    ogImage,
    ogUrl,
    twitterCard,
    noIndex,
    structuredData,
    siteTitle
  ]);

  return null; // This component doesn't render anything
};

// Common structured data schemas
export const createOrganizationSchema = () => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Cyrenza",
  "description": "AI-powered workforce platform for modern organizations",
  "url": "https://cyrenza.com",
  "logo": "https://cyrenza.com/favicon.svg",
  "sameAs": [
    // Add social media URLs when available
  ],
  "contactPoint": {
    "@type": "ContactPoint",
    "contactType": "customer service",
    "url": "https://cyrenza.com/contact/sales"
  }
});

export const createSoftwareSchema = () => ({
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "Cyrenza AI Platform",
  "description": "AI employees and workforce automation platform",
  "url": "https://cyrenza.com",
  "applicationCategory": "BusinessApplication",
  "operatingSystem": "Web",
  "offers": {
    "@type": "Offer",
    "category": "SaaS"
  },
  "provider": {
    "@type": "Organization",
    "name": "Cyrenza"
  }
});

export const createWebPageSchema = (title: string, description: string, url: string) => ({
  "@context": "https://schema.org",
  "@type": "WebPage",
  "name": title,
  "description": description,
  "url": url,
  "isPartOf": {
    "@type": "WebSite",
    "name": "Cyrenza",
    "url": "https://cyrenza.com"
  },
  "primaryImageOfPage": {
    "@type": "ImageObject",
    "url": "https://cyrenza.com/favicon.svg"
  }
});
