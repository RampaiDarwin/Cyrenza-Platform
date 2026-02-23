"use client";

"use client";

import { useEffect } from 'react';

interface SEOProps {
  title: string;
  description: string;
  keywords?: string;
  canonical?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogType?: string;
  ogSiteName?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  twitterCard?: 'summary' | 'summary_large_image' | 'app' | 'player';
  twitterSite?: string;
  twitterCreator?: string;
  structuredData?: object | object[];
  noIndex?: boolean;
  author?: string;
  publishDate?: string;
  modifiedDate?: string;
  locale?: string;
}

export const SEO: React.FC<SEOProps> = ({
  title,
  description,
  keywords = "vertical AI, industry-specific AI Knowledge Workers, AI for finance, AI for legal, AI for real estate, AI for insurance, AI for marketing, AI for consulting, purpose-built AI",
  canonical,
  ogTitle,
  ogDescription,
  ogImage = "https://www.cyrenza.com/images/og-image.jpg",
  ogType = "website",
  ogSiteName = "Cyrenza",
  twitterTitle,
  twitterDescription,
  twitterImage,
  twitterCard = "summary_large_image",
  twitterSite = "@CyrenzaAI",
  twitterCreator = "@CyrenzaAI",
  structuredData,
  noIndex = false,
  author,
  publishDate,
  modifiedDate,
  locale = "en_US"
}) => {
  const baseUrl = "https://www.cyrenza.com";
  const fullCanonical = canonical ? `${baseUrl}${canonical}` : baseUrl;
  
  // Default OpenGraph values
  const finalOgTitle = ogTitle || title;
  const finalOgDescription = ogDescription || description;
  
  // Default Twitter values
  const finalTwitterTitle = twitterTitle || finalOgTitle;
  const finalTwitterDescription = twitterDescription || finalOgDescription;
  const finalTwitterImage = twitterImage || ogImage;

  useEffect(() => {
    // Note: document.title is now managed by Next.js metadata in page.tsx files
    // This component only handles structured data and meta tags not covered by Next.js
    
    // Helper function to update or create meta tags
    const updateMetaTag = (selector: string, attribute: string, content: string) => {
      let element = document.querySelector(selector) as HTMLMetaElement;
      if (element) {
        element.setAttribute('content', content);
      } else {
        element = document.createElement('meta');
        element.setAttribute(attribute, selector.replace(`[${attribute}="`, '').replace('"]', ''));
        element.setAttribute('content', content);
        document.head.appendChild(element);
      }
    };

    // Helper function to update or create link tags
    const updateLinkTag = (rel: string, href: string) => {
      let element = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement;
      if (element) {
        element.setAttribute('href', href);
      } else {
        element = document.createElement('link');
        element.setAttribute('rel', rel);
        element.setAttribute('href', href);
        document.head.appendChild(element);
      }
    };

    // Update basic meta tags
    updateMetaTag('[name="description"]', 'name', description);
    if (keywords) updateMetaTag('[name="keywords"]', 'name', keywords);
    updateMetaTag('[name="robots"]', 'name', noIndex ? "noindex, nofollow" : "index, follow");
    if (author) updateMetaTag('[name="author"]', 'name', author);
    
    // Update canonical link
    updateLinkTag('canonical', fullCanonical);
    
    // Update OpenGraph meta tags
    updateMetaTag('[property="og:title"]', 'property', finalOgTitle);
    updateMetaTag('[property="og:description"]', 'property', finalOgDescription);
    updateMetaTag('[property="og:image"]', 'property', ogImage);
    updateMetaTag('[property="og:type"]', 'property', ogType);
    updateMetaTag('[property="og:url"]', 'property', fullCanonical);
    updateMetaTag('[property="og:site_name"]', 'property', ogSiteName);
    updateMetaTag('[property="og:locale"]', 'property', locale);
    if (publishDate) updateMetaTag('[property="article:published_time"]', 'property', publishDate);
    if (modifiedDate) updateMetaTag('[property="article:modified_time"]', 'property', modifiedDate);
    
    // Update Twitter Card meta tags
    updateMetaTag('[name="twitter:card"]', 'name', twitterCard);
    updateMetaTag('[name="twitter:site"]', 'name', twitterSite);
    updateMetaTag('[name="twitter:creator"]', 'name', twitterCreator);
    updateMetaTag('[name="twitter:title"]', 'name', finalTwitterTitle);
    updateMetaTag('[name="twitter:description"]', 'name', finalTwitterDescription);
    updateMetaTag('[name="twitter:image"]', 'name', finalTwitterImage);
    
    // Update structured data
    if (structuredData) {
      // Remove existing structured data scripts
      const existingScripts = document.querySelectorAll('script[type="application/ld+json"]');
      existingScripts.forEach(script => script.remove());
      
      // Handle multiple structured data objects
      const dataArray = Array.isArray(structuredData) ? structuredData : [structuredData];
      
      dataArray.forEach(data => {
        const scriptElement = document.createElement('script');
        scriptElement.type = 'application/ld+json';
        scriptElement.textContent = JSON.stringify(data);
        document.head.appendChild(scriptElement);
      });
    }
    
    return () => {
      // Cleanup: remove dynamically added structured data scripts only
      // Note: Do NOT reset document.title - Next.js metadata handles this
      const existingScripts = document.querySelectorAll('script[type="application/ld+json"]');
      existingScripts.forEach(script => script.remove());
    };
  }, [title, description, keywords, fullCanonical, finalOgTitle, finalOgDescription, ogImage, ogType, ogSiteName, locale, publishDate, modifiedDate, finalTwitterTitle, finalTwitterDescription, finalTwitterImage, twitterCard, twitterSite, twitterCreator, structuredData, noIndex, author]);

  return null; // This component doesn't render anything
};
