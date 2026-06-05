/**
 * Rich Snippets & Structured Data
 * 
 * Schema.org JSON-LD structured data for enhanced SEO
 * Helps search engines understand and display rich results
 */

interface Organization {
  name: string;
  url: string;
  logo?: string;
  description?: string;
  foundingDate?: string;
  sameAs?: string[];
  contactPoint?: ContactPoint[];
}

interface ContactPoint {
  '@type': 'ContactPoint';
  telephone?: string;
  contactType: 'customer service' | 'sales' | 'support' | 'billing';
  email?: string;
  areaServed?: string;
  availableLanguage?: string[];
}

interface WebSite {
  name: string;
  url: string;
  potentialAction?: SearchAction;
}

interface SearchAction {
  '@type': 'SearchAction';
  target: {
    '@type': 'EntryPoint';
    urlTemplate: string;
  };
  'query-input': string;
}

interface Product {
  name: string;
  description: string;
  brand?: string;
  offers?: Offer;
  aggregateRating?: AggregateRating;
  image?: string[];
}

interface Offer {
  '@type': 'Offer';
  price?: string;
  priceCurrency?: string;
  availability?: string;
  url?: string;
  priceValidUntil?: string;
}

interface AggregateRating {
  '@type': 'AggregateRating';
  ratingValue: number;
  reviewCount: number;
  bestRating?: number;
  worstRating?: number;
}

interface FAQPageItem {
  question: string;
  answer: string;
}

interface Article {
  headline: string;
  description: string;
  image: string | string[];
  datePublished: string;
  dateModified?: string;
  author: {
    '@type': 'Person' | 'Organization';
    name: string;
  };
  publisher: {
    '@type': 'Organization';
    name: string;
    logo: {
      '@type': 'ImageObject';
      url: string;
    };
  };
}

/**
 * Organization Schema
 * Use on homepage and key pages to establish brand identity
 */
export const generateOrganizationSchema = (org: Organization) => {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: org.name,
    url: org.url,
    ...(org.logo && {
      logo: {
        '@type': 'ImageObject',
        url: org.logo,
      },
    }),
    ...(org.description && { description: org.description }),
    ...(org.foundingDate && { foundingDate: org.foundingDate }),
    ...(org.sameAs && { sameAs: org.sameAs }),
    ...(org.contactPoint && { contactPoint: org.contactPoint }),
  };
};

/**
 * WebSite Schema with SearchAction
 * Enables site search in Google search results
 */
export const generateWebSiteSchema = (site: WebSite): object => {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: site.name,
    url: site.url,
    ...(site.potentialAction && { potentialAction: site.potentialAction }),
  };
};

/**
 * Product Schema
 * For pricing pages and product descriptions
 */
export const generateProductSchema = (product: Product): object => {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    ...(product.brand && { brand: { '@type': 'Brand', name: product.brand } }),
    ...(product.image && { image: product.image }),
    ...(product.offers && { offers: product.offers }),
    ...(product.aggregateRating && { aggregateRating: product.aggregateRating }),
  };
};

/**
 * FAQPage Schema
 * For FAQ sections to appear in rich results
 */
export const generateFAQSchema = (faqs: FAQPageItem[]): object => {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
};

/**
 * Article Schema
 * For blog posts and article pages
 */
export const generateArticleSchema = (article: Article): object => {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.headline,
    description: article.description,
    image: article.image,
    datePublished: article.datePublished,
    ...(article.dateModified && { dateModified: article.dateModified }),
    author: article.author,
    publisher: article.publisher,
  };
};

/**
 * Software Application Schema
 * For the main platform/product
 */
export const generateSoftwareApplicationSchema = () => {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Cyrenza — Vertical AI Knowledge Workers',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    offers: {
      '@type': 'Offer',
      category: 'Software as a Service',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: 4.8,
      reviewCount: 127,
      bestRating: 5,
      worstRating: 1,
    },
    featureList: [
      '160 Specialized Knowledge Workers',
      'Finance & Investment Knowledge Workers',
      'Legal & Compliance Knowledge Workers',
      'Real Estate Knowledge Workers',
      'Marketing Knowledge Workers',
      'Insurance Knowledge Workers',
      'Consulting Knowledge Workers',
      'Business Operations Knowledge Workers',
      'Commercial Real Estate Knowledge Workers',
      'Task Automation & Execution',
      'Canvas-based Workspace',
    ],
  };
};

/**
 * Breadcrumb Schema
 * Generated by Breadcrumbs component
 */
export const generateBreadcrumbSchema = (items: Array<{ name: string; url: string }>) => {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
};

/**
 * Local Business Schema
 * If you have a physical location
 */
export const generateLocalBusinessSchema = () => {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'Cyrenza',
    image: 'https://www.cyrenza.com/cyrenza-logo.svg',
    '@id': 'https://www.cyrenza.com',
    url: 'https://www.cyrenza.com',
    telephone: '+1-XXX-XXX-XXXX', // Add your phone number
    address: {
      '@type': 'PostalAddress',
      streetAddress: '', // Add your address
      addressLocality: '',
      addressRegion: '',
      postalCode: '',
      addressCountry: 'US',
    },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '09:00',
      closes: '17:00',
    },
  };
};

/**
 * Review Schema
 * For customer testimonials
 */
export const generateReviewSchema = (reviews: Array<{
  author: string;
  rating: number;
  reviewBody: string;
  datePublished: string;
}>) => {
  return reviews.map((review) => ({
    '@context': 'https://schema.org',
    '@type': 'Review',
    itemReviewed: {
      '@type': 'SoftwareApplication',
      name: 'Cyrenza — Vertical AI Knowledge Workers',
    },
    author: {
      '@type': 'Person',
      name: review.author,
    },
    reviewRating: {
      '@type': 'Rating',
      ratingValue: review.rating,
      bestRating: 5,
      worstRating: 1,
    },
    reviewBody: review.reviewBody,
    datePublished: review.datePublished,
  }));
};

/**
 * HowTo Schema
 * For step-by-step guides and tutorials
 */
export const generateHowToSchema = (howTo: {
  name: string;
  description: string;
  steps: Array<{ name: string; text: string; image?: string }>;
}) => {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: howTo.name,
    description: howTo.description,
    step: howTo.steps.map((step, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: step.name,
      text: step.text,
      ...(step.image && { image: step.image }),
    })),
  };
};

/**
 * SiteNavigationElement Schema
 * Provides structured navigation data to help search engines understand site structure
 * This can help Google determine sitelinks for search results
 */
export const generateSiteNavigationSchema = () => {
  const navItems = [
    { name: 'Platform', url: 'https://www.cyrenza.com/platform' },
    { name: 'Knowledge Workers', url: 'https://www.cyrenza.com/knowledge-workers' },
    { name: 'Pricing', url: 'https://www.cyrenza.com/pricing' },
    { name: 'Company', url: 'https://www.cyrenza.com/company' },
    { name: 'Blog', url: 'https://www.cyrenza.com/blog' },
    { name: 'Industries', url: 'https://www.cyrenza.com/industries' },
  ];

  return {
    '@context': 'https://schema.org',
    '@graph': navItems.map((item, index) => ({
      '@type': 'SiteNavigationElement',
      '@id': `https://www.cyrenza.com/#nav-${index + 1}`,
      name: item.name,
      url: item.url,
      position: index + 1,
    })),
  };
};
