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
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  structuredData?: object;
  noIndex?: boolean;
}

export const SEO: React.FC<SEOProps> = ({
  title,
  description,
  keywords = "AI employees, AI knowledge workers, specialized AI workforce, business automation, digital transformation, AI platform, enterprise AI",
  canonical,
  ogTitle,
  ogDescription,
  ogImage = "https://cyrenza.com/images/og-image.jpg",
  ogType = "website",
  twitterTitle,
  twitterDescription,
  twitterImage,
  structuredData,
  noIndex = false
}) => {
  const baseUrl = "https://cyrenza.com";
  const fullCanonical = canonical ? `${baseUrl}${canonical}` : baseUrl;
  
  // Default OpenGraph values
  const finalOgTitle = ogTitle || title;
  const finalOgDescription = ogDescription || description;
  
  // Default Twitter values
  const finalTwitterTitle = twitterTitle || finalOgTitle;
  const finalTwitterDescription = twitterDescription || finalOgDescription;
  const finalTwitterImage = twitterImage || ogImage;

  useEffect(() => {
    // Update document title
    document.title = title;
    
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
    
    // Update canonical link
    updateLinkTag('canonical', fullCanonical);
    
    // Update OpenGraph meta tags
    updateMetaTag('[property="og:title"]', 'property', finalOgTitle);
    updateMetaTag('[property="og:description"]', 'property', finalOgDescription);
    updateMetaTag('[property="og:image"]', 'property', ogImage);
    updateMetaTag('[property="og:type"]', 'property', ogType);
    updateMetaTag('[property="og:url"]', 'property', fullCanonical);
    
    // Update Twitter Card meta tags
    updateMetaTag('[name="twitter:title"]', 'name', finalTwitterTitle);
    updateMetaTag('[name="twitter:description"]', 'name', finalTwitterDescription);
    updateMetaTag('[name="twitter:image"]', 'name', finalTwitterImage);
    
    // Update structured data
    if (structuredData) {
      let scriptElement = document.querySelector('script[type="application/ld+json"]') as HTMLScriptElement;
      if (scriptElement) {
        scriptElement.textContent = JSON.stringify(structuredData);
      } else {
        scriptElement = document.createElement('script');
        scriptElement.type = 'application/ld+json';
        scriptElement.textContent = JSON.stringify(structuredData);
        document.head.appendChild(scriptElement);
      }
    }
    
    return () => {
      // Cleanup function to reset to default values when component unmounts
      document.title = "Cyrenza - AI Employee Platform | 62 Specialized AI Knowledge Workers";
    };
  }, [title, description, keywords, fullCanonical, finalOgTitle, finalOgDescription, ogImage, ogType, finalTwitterTitle, finalTwitterDescription, finalTwitterImage, structuredData, noIndex]);

  return null; // This component doesn't render anything
};
