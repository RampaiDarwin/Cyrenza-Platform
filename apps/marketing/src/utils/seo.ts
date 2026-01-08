/**
 * SEO utilities for URL management, canonical URLs, and structured data
 * Following Google's SEO best practices for site organization
 * 
 * NOTE: Redirects are now managed in /config/redirects.ts
 * This file focuses on SEO metadata, canonical URLs, and structured data
 */

import { ROUTES } from '@/router/routes';

/**
 * Generate canonical URL for a given path
 */
export const generateCanonicalUrl = (path: string, baseUrl: string = 'https://cyrenza.com'): string => {
  // Remove trailing slashes and ensure single leading slash
  const cleanPath = path.replace(/\/+$/, '') || '/';
  return `${baseUrl}${cleanPath}`;
};

/**
 * Get page metadata for SEO based on route
 */
export const getPageMetadata = (path: string) => {
  const metadataMap: Record<string, { title: string; description: string; keywords: string[] }> = {
    // Marketing Pages (Root Level)
    [ROUTES.ROOT]: {
      title: 'Cyrenza - AI Knowledge Worker Platform | 80 Specialized Knowledge Workers',
      description: 'Deploy 80 specialized Knowledge Workers across Finance, Legal, Real Estate, Marketing, Insurance, Consulting, Business & Commercial Real Estate. Transform your business with Knowledge Workers that work 24/7.',
      keywords: ['AI knowledge workers', 'knowledge workers', 'AI workforce', 'business automation', 'digital transformation', 'enterprise AI', 'AI platform'],
    },
    [ROUTES.KNOWLEDGE_WORKERS]: {
      title: 'AI Knowledge Workers - 80 Specialized Knowledge Workers | Cyrenza',
      description: 'Meet our 80 Knowledge Workers specialized across 8 industries: Finance, Legal, Real Estate, Marketing, Insurance, Consulting, Business & Commercial Real Estate. Each handles domain-specific tasks with expert-level precision.',
      keywords: ['AI knowledge workers', 'specialized knowledge workers', 'AI workforce', 'business AI', 'professional AI assistants', 'AI experts', 'industry AI specialists'],
    },
    [ROUTES.MEET_AI_EMPLOYEES]: {
      title: 'Meet Our Knowledge Workers - Specialized Digital Workforce | Cyrenza',
      description: 'Discover Cyrenza\'s comprehensive Knowledge Worker roster. From financial analysts to legal researchers, our Knowledge Workers transform how businesses operate.',
      keywords: ['Knowledge Workers showcase', 'digital workforce', 'AI team members', 'business AI solutions', 'Knowledge Worker directory'],
    },
    [ROUTES.SOLUTIONS]: {
      title: 'AI Solutions for Every Industry | Cyrenza Platform',
      description: 'Industry-specific AI workforce solutions for startups, enterprises, agencies, and e-commerce. Deploy specialized Knowledge Workers tailored to your business needs.',
      keywords: ['AI solutions', 'industry AI', 'business AI solutions', 'AI workforce solutions', 'enterprise AI'],
    },
    [ROUTES.PRICING]: {
      title: 'Pricing - Knowledge Worker Platform | Cyrenza',
      description: 'Transparent pricing for Knowledge Workers. Scale your AI workforce with flexible plans designed for businesses of all sizes.',
      keywords: ['Knowledge Worker pricing', 'AI workforce cost', 'business AI pricing', 'AI platform plans', 'digital workforce cost'],
    },
    [ROUTES.ABOUT]: {
      title: 'About Cyrenza - Leading Knowledge Worker Platform Company',
      description: 'Learn about Cyrenza\'s mission to transform work through specialized Knowledge Workers. Discover how we\'re building the future of AI-powered workforce.',
      keywords: ['about cyrenza', 'AI company', 'Knowledge Worker platform', 'future of work', 'AI innovation'],
    },
    [ROUTES.FEATURES]: {
      title: 'Platform Features - Knowledge Worker Capabilities | Cyrenza',
      description: 'Explore Cyrenza\'s powerful features: task automation, AI collaboration, workflow orchestration, and intelligent business process management.',
      keywords: ['AI platform features', 'Knowledge Worker capabilities', 'business automation features', 'AI workflow tools'],
    },
    [ROUTES.BLOGS]: {
      title: 'AI & Future of Work Blog | Cyrenza',
      description: 'Expert insights on Knowledge Workers, digital transformation, and the future of work. Stay updated with the latest trends in AI-powered business solutions',
      keywords: ['AI blog', 'future of work', 'AI insights', 'digital transformation', 'AI trends', 'business AI'],
    },

    // Product Pages (App Level)
    [ROUTES.WORKSPACE]: {
      title: 'AI Workspace - Collaborate with Knowledge Workers | Cyrenza',
      description: 'Your intelligent workspace where Knowledge Workers collaborate to execute tasks, manage projects, and drive business results. Canvas-based workspace for maximum productivity.',
      keywords: ['AI workspace', 'AI collaboration', 'task management', 'AI project management', 'business workspace'],
    },
    [ROUTES.AI_EMPLOYEES]: {
      title: 'Knowledge Worker Dashboard - Manage Your AI Workforce | Cyrenza',
      description: 'Manage, monitor, and interact with your Knowledge Workers from a centralized dashboard. Track performance, assign tasks, and optimize your AI workforce.',
      keywords: ['Knowledge Worker dashboard', 'AI workforce management', 'Knowledge Worker monitoring', 'AI task assignment'],
    },
    [ROUTES.AI_ACTIVITY_DASHBOARD]: {
      title: 'AI Activity Dashboard - Real-time Knowledge Worker Monitoring',
      description: 'Monitor your Knowledge Workers\' activities in real-time. Track task progress, performance metrics, and productivity insights across your AI workforce.',
      keywords: ['AI activity monitoring', 'Knowledge Worker tracking', 'AI performance metrics', 'workforce analytics'],
    },
    [ROUTES.TASK_MANAGEMENT_NEW]: {
      title: 'AI Task Management - Orchestrate Your AI Workforce',
      description: 'Create, assign, and track tasks for your Knowledge Workers. Advanced task orchestration and workflow management for optimal AI workforce productivity.',
      keywords: ['AI task management', 'AI workflow orchestration', 'task automation', 'AI project management'],
    },
    [ROUTES.ANALYTICS]: {
      title: 'AI Workforce Analytics - Performance Insights & Metrics',
      description: 'Comprehensive analytics for your AI workforce. Track productivity, ROI, task completion rates, and optimize your Knowledge Worker performance.',
      keywords: ['AI workforce analytics', 'AI performance metrics', 'business intelligence', 'AI ROI tracking'],
    },

    // Demo & Interactive
    [ROUTES.DEMO_LANDING]: {
      title: 'Interactive Knowledge Worker Demo - Experience Cyrenza Platform',
      description: 'Try Cyrenza\'s Knowledge Workers with our interactive demo. See how Knowledge Workers can transform your business operations - no setup required.',
      keywords: ['AI demo', 'interactive AI demo', 'Knowledge Worker trial', 'platform demonstration', 'AI workforce preview'],
    },

    // Authentication
    [ROUTES.LOGIN]: {
      title: 'Login - Access Your AI Workforce | Cyrenza',
      description: 'Log in to your Cyrenza account to access your Knowledge Workers, manage tasks, and collaborate with your intelligent workforce.',
      keywords: ['login', 'AI platform access', 'workforce management login'],
    },
    [ROUTES.REGISTER]: {
      title: 'Sign Up - Start Your AI Workforce Journey | Cyrenza',
      description: 'Create your Cyrenza account and deploy specialized Knowledge Workers. Transform your business with intelligent automation and AI-powered workforce.',
      keywords: ['sign up', 'AI platform registration', 'start AI workforce', 'business transformation'],
    },

    // Legal
    [ROUTES.TERMS]: {
      title: 'Terms of Service - Cyrenza AI Platform',
      description: 'Terms and conditions for using Cyrenza\'s Knowledge Worker platform and services.',
      keywords: ['terms of service', 'platform terms', 'AI service terms'],
    },
    [ROUTES.PRIVACY]: {
      title: 'Privacy Policy - Data Protection | Cyrenza',
      description: 'Learn how Cyrenza protects your data and privacy while you work with Knowledge Workers.',
      keywords: ['privacy policy', 'data protection', 'AI platform privacy'],
    },
  };

  return metadataMap[path] || {
    title: 'Cyrenza - AI-Powered Workforce Platform',
    description: 'Transform your business with Knowledge Workers that work 24/7.',
    keywords: ['AI workforce', 'Knowledge Workers', 'business automation'],
  };
};

/**
 * Generate breadcrumb data for SEO
 */
export const generateBreadcrumbs = (path: string) => {
  const segments = path.split('/').filter(Boolean);
  const breadcrumbs: Array<{ name: string; url: string }> = [{ name: 'Home', url: ROUTES.ROOT }];
  
  let currentPath = '';
  segments.forEach((segment) => {
    currentPath += `/${segment}`;
    
    // Create human-readable names for breadcrumbs
    const nameMap: Record<string, string> = {
      'ai': 'AI',
      'employees': 'Employees',
      'workspace': 'Workspace',
      'data': 'Data',
      'tools': 'Tools',
      'auth': 'Authentication',
      'demo': 'Demo',
      'company': 'Company',
      'legal': 'Legal',
      'task-management': 'Task Management',
      'conversations': 'Conversations',
      'integrations': 'Integrations',
      'files-documents': 'Files & Documents',
    };
    
    const name = nameMap[segment] || segment.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
    
    breadcrumbs.push({ name, url: currentPath });
  });
  
  return breadcrumbs;
};

/**
 * Check if a URL should be redirected
 * NOTE: Redirects are now handled in /config/redirects.ts
 * This function is deprecated - use checkForRedirect from redirects.ts instead
 */
export const shouldRedirect = (_path: string): string | null => {
  // Import redirects from centralized config
  // This maintains backward compatibility
  return null; // Redirects handled by RedirectManager component
};

/**
 * Generate structured data for pages
 */
export const generateStructuredData = (path: string, metadata: ReturnType<typeof getPageMetadata>) => {
  const baseStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: metadata.title,
    description: metadata.description,
    url: generateCanonicalUrl(path),
    isPartOf: {
      '@type': 'WebSite',
      name: 'Cyrenza',
      url: 'https://cyrenza.com',
      publisher: {
        '@type': 'Organization',
        name: 'Cyrenza',
        url: 'https://cyrenza.com',
        logo: {
          '@type': 'ImageObject',
          url: 'https://cyrenza.com/cyrenza-logo.svg',
          width: 200,
          height: 50
        }
      }
    },
    inLanguage: 'en-US',
    dateModified: new Date().toISOString()
  };

  // Add specific structured data for different page types
  if (path === ROUTES.ROOT) {
    return {
      ...baseStructuredData,
      '@type': ['WebSite', 'Organization'],
      name: 'Cyrenza - AI Knowledge Worker Platform',
      alternateName: 'Cyrenza AI',
      description: 'Leading AI Knowledge Worker platform with 80 specialized Knowledge Workers across 8 industries: Finance, Legal, Real Estate, Marketing, Insurance, Consulting, Business & Commercial Real Estate.',
      foundingDate: '2024',
      industry: 'Artificial Intelligence',
      numberOfEmployees: '1-50',
      knowsAbout: [
        'Artificial Intelligence',
        'Knowledge Workers',
        'Business Automation',
        'Digital Transformation',
        'Knowledge Workers',
        'Enterprise AI'
      ],
      offers: {
        '@type': 'Offer',
        name: 'Knowledge Worker Platform',
        description: 'Specialized Knowledge Workers for business operations',
        category: 'Software as a Service'
      },
      potentialAction: [
        {
          '@type': 'SearchAction',
          target: 'https://cyrenza.com/search?q={search_term_string}',
          'query-input': 'required name=search_term_string'
        },
        {
          '@type': 'RegisterAction',
          target: 'https://cyrenza.com/auth/register',
          result: {
            '@type': 'Account',
            name: 'Cyrenza Account'
          }
        }
      ]
    };
  }

  if (path === ROUTES.KNOWLEDGE_WORKERS) {
    return {
      ...baseStructuredData,
      '@type': 'ItemList',
      name: 'AI Knowledge Workers',
      description: '80 specialized Knowledge Workers across 8 business industries',
      numberOfItems: 80,
      itemListElement: [
        {
          '@type': 'SoftwareApplication',
          name: 'Finance Knowledge Workers',
          description: '10 Knowledge Workers for Finance & Investment operations',
          applicationCategory: 'BusinessApplication'
        },
        {
          '@type': 'SoftwareApplication', 
          name: 'Legal Knowledge Workers',
          description: '10 Knowledge Workers for Legal & Compliance operations',
          applicationCategory: 'BusinessApplication'
        },
        {
          '@type': 'SoftwareApplication',
          name: 'Real Estate Knowledge Workers', 
          description: '10 Knowledge Workers for Real Estate operations',
          applicationCategory: 'BusinessApplication'
        }
      ]
    };
  }

  if (path === ROUTES.PRICING) {
    return {
      ...baseStructuredData,
      '@type': 'PriceSpecification',
      name: 'Knowledge Worker Platform Pricing',
      description: 'Flexible pricing plans for AI workforce solutions'
    };
  }

  if (path.startsWith('/app/')) {
    return {
      ...baseStructuredData,
      '@type': 'SoftwareApplication',
      name: 'Cyrenza AI Workspace',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
        description: 'Free trial available'
      },
      featureList: [
        'Knowledge Worker Management',
        'Task Automation',
        'Workflow Orchestration', 
        'Analytics & Reporting',
        'Team Collaboration'
      ]
    };
  }

  if (path.startsWith('/blog/')) {
    return {
      ...baseStructuredData,
      '@type': 'BlogPosting',
      headline: metadata.title,
      author: {
        '@type': 'Organization',
        name: 'Cyrenza'
      },
      publisher: {
        '@type': 'Organization',
        name: 'Cyrenza',
        logo: {
          '@type': 'ImageObject',
          url: 'https://cyrenza.com/cyrenza-logo.svg'
        }
      },
      datePublished: new Date().toISOString(),
      mainEntityOfPage: generateCanonicalUrl(path)
    };
  }

  if (path.startsWith('/solutions/')) {
    return {
      ...baseStructuredData,
      '@type': 'Service',
      name: metadata.title,
      provider: {
        '@type': 'Organization',
        name: 'Cyrenza'
      },
      serviceType: 'AI Workforce Solutions',
      areaServed: 'Worldwide'
    };
  }

  return baseStructuredData;
};
