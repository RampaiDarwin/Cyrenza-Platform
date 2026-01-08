"use client";

import React, { useEffect } from 'react';
import { useLocation } from '@/lib/navigation';
import { generateCanonicalUrl, getPageMetadata, generateStructuredData, generateBreadcrumbs } from '@/utils/seo';

interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string[];
  canonical?: string;
  noindex?: boolean;
  ogImage?: string;
  url?: string;
  breadcrumbs?: { name: string; url: string; }[];
  structuredData?: any;
}

export const SEOHead: React.FC<SEOHeadProps> = ({
  title,
  description,
  keywords,
  canonical,
  noindex = false,
  ogImage = '/cyrenza-favicon.svg',
}) => {
  const location = useLocation();
  
  useEffect(() => {
    const metadata = getPageMetadata(location.pathname);
    const breadcrumbs = generateBreadcrumbs(location.pathname);
    
    const finalTitle = title || metadata.title;
    const finalDescription = description || metadata.description;
    const finalKeywords = keywords || metadata.keywords;
    const canonicalUrl = canonical || generateCanonicalUrl(location.pathname);
    
    // Update document title
    document.title = finalTitle;
    
    // Update meta tags
    const updateOrCreateMeta = (name: string, content: string, property?: boolean) => {
      const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`;
      let meta = document.querySelector(selector) as HTMLMetaElement;
      
      if (!meta) {
        meta = document.createElement('meta');
        if (property) {
          meta.setAttribute('property', name);
        } else {
          meta.setAttribute('name', name);
        }
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };
    
    // Update canonical link
    const updateCanonical = (href: string) => {
      let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        document.head.appendChild(canonical);
      }
      canonical.setAttribute('href', href);
    };
    
    // Update structured data
    const updateStructuredData = (data: object, id: string) => {
      let script = document.querySelector(`script#${id}`) as HTMLScriptElement;
      if (!script) {
        script = document.createElement('script');
        script.setAttribute('type', 'application/ld+json');
        script.setAttribute('id', id);
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(data);
    };
    
    // Basic meta tags
    updateOrCreateMeta('description', finalDescription);
    updateOrCreateMeta('keywords', finalKeywords.join(', '));
    updateOrCreateMeta('robots', noindex ? 'noindex, nofollow' : 'index, follow');
    updateOrCreateMeta('author', 'Cyrenza');
    updateOrCreateMeta('language', 'en');
    updateOrCreateMeta('theme-color', '#000000');
    
    // Open Graph
    updateOrCreateMeta('og:title', finalTitle, true);
    updateOrCreateMeta('og:description', finalDescription, true);
    updateOrCreateMeta('og:url', canonicalUrl, true);
    updateOrCreateMeta('og:image', ogImage, true);
    updateOrCreateMeta('og:image:width', '1200', true);
    updateOrCreateMeta('og:image:height', '630', true);
    updateOrCreateMeta('og:image:alt', 'Cyrenza Knowledge Worker Platform', true);
    updateOrCreateMeta('og:type', 'website', true);
    updateOrCreateMeta('og:site_name', 'Cyrenza', true);
    updateOrCreateMeta('og:locale', 'en_US', true);
    
    // Twitter Card
    updateOrCreateMeta('twitter:card', 'summary_large_image');
    updateOrCreateMeta('twitter:title', finalTitle);
    updateOrCreateMeta('twitter:description', finalDescription);
    updateOrCreateMeta('twitter:image', ogImage);
    updateOrCreateMeta('twitter:image:alt', 'Cyrenza Knowledge Worker Platform');
    updateOrCreateMeta('twitter:site', '@CyrenzaAI');
    updateOrCreateMeta('twitter:creator', '@CyrenzaAI');
    
    // Additional SEO meta tags
    updateOrCreateMeta('application-name', 'Cyrenza');
    updateOrCreateMeta('msapplication-TileColor', '#000000');
    updateOrCreateMeta('apple-mobile-web-app-title', 'Cyrenza');
    updateOrCreateMeta('apple-mobile-web-app-capable', 'yes');
    updateOrCreateMeta('apple-mobile-web-app-status-bar-style', 'black-translucent');
    
    // Canonical URL
    updateCanonical(canonicalUrl);
    
    // Structured Data
    const structuredData = generateStructuredData(location.pathname, {
      title: finalTitle,
      description: finalDescription,
      keywords: finalKeywords,
    });
    updateStructuredData(structuredData, 'page-structured-data');
    
    // Breadcrumb Structured Data
    if (breadcrumbs.length > 1) {
      const breadcrumbStructuredData = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((crumb, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: crumb.name,
          item: generateCanonicalUrl(crumb.url),
        })),
      };
      updateStructuredData(breadcrumbStructuredData, 'breadcrumb-structured-data');
    }
  }, [location.pathname, title, description, keywords, canonical, noindex, ogImage]);

  return null; // This component doesn't render anything
};

// Higher-order component for easy SEO integration
export const withSEO = <P extends object>(
  Component: React.ComponentType<P>,
  seoProps?: Partial<SEOHeadProps>
) => {
  return (props: P) => (
    <>
      <SEOHead {...seoProps} />
      <Component {...props} />
    </>
  );
};
