/**
 * SEO utilities for URL management, canonical URLs, and redirects
 * Following Google's SEO best practices for site organization
 */

import { ROUTES } from '@/router/routes';

// Legacy URL mappings for redirects (old URL -> new URL)
export const LEGACY_REDIRECTS: Record<string, string> = {
  // AI-related redirects
  '/ai-employees': ROUTES.AI_EMPLOYEES,
  '/ai-employee': ROUTES.AI_EMPLOYEES,
  '/meet-ai-employees': ROUTES.MEET_AI_EMPLOYEES,
  '/ai-activity-dashboard': ROUTES.AI_ACTIVITY_DASHBOARD,
  '/ai-employee-workspace': ROUTES.AI_EMPLOYEE_WORKSPACE,
  
  // Workspace redirects
  '/tasks': ROUTES.TASKS,
  '/task-management': ROUTES.TASK_MANAGEMENT_NEW,
  '/collaboration': ROUTES.COLLABORATION,
  '/kanban': ROUTES.KANBAN,
  '/kanban-workspace': ROUTES.KANBAN_WORKSPACE,
  '/block-workspace': ROUTES.BLOCK_WORKSPACE,
  '/employee-workspace-integration': ROUTES.EMPLOYEE_WORKSPACE_INTEGRATION,
  '/employee-workspace-output': ROUTES.EMPLOYEE_WORKSPACE_OUTPUT,
  
  // Data redirects
  '/conversations': ROUTES.CONVERSATIONS,
  '/messages': ROUTES.MESSAGES,
  '/analytics': ROUTES.ANALYTICS,
  '/archive': ROUTES.ARCHIVE,
  '/training-data': ROUTES.TRAINING_DATA,
  
  // Tools redirects
  '/files-documents': ROUTES.FILES_DOCUMENTS,
  '/integrations': ROUTES.INTEGRATIONS,
  
  // Auth redirects
  '/login': ROUTES.LOGIN,
  '/register': ROUTES.REGISTER,
  '/forgot-password': ROUTES.FORGOT_PASSWORD,
  
  // Demo redirects
  '/demo-landing': ROUTES.DEMO_LANDING,
  '/demo-onboarding': ROUTES.DEMO_ONBOARDING,
  '/talk-to-sales': ROUTES.TALK_TO_SALES,
  
  // Company redirects
  '/about': ROUTES.ABOUT,
  '/pricing': ROUTES.PRICING,
  '/blogs': ROUTES.BLOGS,
  '/resources': ROUTES.RESOURCES,
  
  // Legal redirects
  '/terms': ROUTES.TERMS,
  '/privacy': ROUTES.PRIVACY,
  '/cookies': ROUTES.COOKIES,
  '/security': ROUTES.SECURITY,
  '/docs': ROUTES.DOCS,
};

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
      title: 'Cyrenza - AI Employee Platform | 62 Specialized AI Knowledge Workers',
      description: 'Deploy 62 specialized AI employees across Finance, Legal, Real Estate, Marketing, Insurance & Consulting. Transform your business with AI knowledge workers that work 24/7.',
      keywords: ['AI employees', 'AI knowledge workers', 'AI workforce', 'business automation', 'digital transformation', 'enterprise AI', 'AI platform'],
    },
    [ROUTES.KNOWLEDGE_WORKERS]: {
      title: 'AI Knowledge Workers - 62 Specialized AI Employees | Cyrenza',
      description: 'Meet our 62 AI knowledge workers specialized in Finance, Legal, Real Estate, Marketing, Insurance & Consulting. Each AI employee handles domain-specific tasks with expert-level precision.',
      keywords: ['AI knowledge workers', 'specialized AI employees', 'AI workforce', 'business AI', 'professional AI assistants', 'AI experts', 'industry AI specialists'],
    },
    [ROUTES.MEET_AI_EMPLOYEES]: {
      title: 'Meet Our AI Employees - Specialized Digital Workforce | Cyrenza',
      description: 'Discover Cyrenza\'s comprehensive AI employee roster. From financial analysts to legal researchers, our AI knowledge workers transform how businesses operate.',
      keywords: ['AI employees showcase', 'digital workforce', 'AI team members', 'business AI solutions', 'AI employee directory'],
    },
    [ROUTES.SOLUTIONS]: {
      title: 'AI Solutions for Every Industry | Cyrenza Platform',
      description: 'Industry-specific AI workforce solutions for startups, enterprises, agencies, and e-commerce. Deploy specialized AI employees tailored to your business needs.',
      keywords: ['AI solutions', 'industry AI', 'business AI solutions', 'AI workforce solutions', 'enterprise AI'],
    },
    [ROUTES.PRICING]: {
      title: 'Pricing - AI Employee Platform | Cyrenza',
      description: 'Transparent pricing for AI employees and knowledge workers. Scale your AI workforce with flexible plans designed for businesses of all sizes.',
      keywords: ['AI employee pricing', 'AI workforce cost', 'business AI pricing', 'AI platform plans', 'digital employee cost'],
    },
    [ROUTES.ABOUT]: {
      title: 'About Cyrenza - Leading AI Employee Platform Company',
      description: 'Learn about Cyrenza\'s mission to transform work through specialized AI employees. Discover how we\'re building the future of AI-powered workforce.',
      keywords: ['about cyrenza', 'AI company', 'AI employee platform', 'future of work', 'AI innovation'],
    },
    [ROUTES.FEATURES]: {
      title: 'Platform Features - AI Employee Capabilities | Cyrenza',
      description: 'Explore Cyrenza\'s powerful features: task automation, AI collaboration, workflow orchestration, and intelligent business process management.',
      keywords: ['AI platform features', 'AI employee capabilities', 'business automation features', 'AI workflow tools'],
    },
    [ROUTES.BLOGS]: {
      title: 'AI & Future of Work Blog | Cyrenza',
      description: 'Expert insights on AI employees, digital transformation, and the future of work. Stay updated with the latest trends in AI-powered business solutions.',
      keywords: ['AI blog', 'future of work', 'AI insights', 'digital transformation', 'AI trends', 'business AI'],
    },

    // Product Pages (App Level)
    [ROUTES.WORKSPACE]: {
      title: 'AI Workspace - Collaborate with AI Employees | Cyrenza',
      description: 'Your intelligent workspace where AI employees collaborate to execute tasks, manage projects, and drive business results. Canvas-based workspace for maximum productivity.',
      keywords: ['AI workspace', 'AI collaboration', 'task management', 'AI project management', 'business workspace'],
    },
    [ROUTES.AI_EMPLOYEES]: {
      title: 'AI Employee Dashboard - Manage Your AI Workforce | Cyrenza',
      description: 'Manage, monitor, and interact with your AI employees from a centralized dashboard. Track performance, assign tasks, and optimize your AI workforce.',
      keywords: ['AI employee dashboard', 'AI workforce management', 'AI employee monitoring', 'AI task assignment'],
    },
    [ROUTES.AI_ACTIVITY_DASHBOARD]: {
      title: 'AI Activity Dashboard - Real-time AI Employee Monitoring',
      description: 'Monitor your AI employees\' activities in real-time. Track task progress, performance metrics, and productivity insights across your AI workforce.',
      keywords: ['AI activity monitoring', 'AI employee tracking', 'AI performance metrics', 'workforce analytics'],
    },
    [ROUTES.TASK_MANAGEMENT_NEW]: {
      title: 'AI Task Management - Orchestrate Your AI Workforce',
      description: 'Create, assign, and track tasks for your AI employees. Advanced task orchestration and workflow management for optimal AI workforce productivity.',
      keywords: ['AI task management', 'AI workflow orchestration', 'task automation', 'AI project management'],
    },
    [ROUTES.ANALYTICS]: {
      title: 'AI Workforce Analytics - Performance Insights & Metrics',
      description: 'Comprehensive analytics for your AI workforce. Track productivity, ROI, task completion rates, and optimize your AI employee performance.',
      keywords: ['AI workforce analytics', 'AI performance metrics', 'business intelligence', 'AI ROI tracking'],
    },

    // Demo & Interactive
    [ROUTES.DEMO_LANDING]: {
      title: 'Interactive AI Employee Demo - Experience Cyrenza Platform',
      description: 'Try Cyrenza\'s AI employees with our interactive demo. See how AI knowledge workers can transform your business operations - no setup required.',
      keywords: ['AI demo', 'interactive AI demo', 'AI employee trial', 'platform demonstration', 'AI workforce preview'],
    },

    // Authentication
    [ROUTES.LOGIN]: {
      title: 'Login - Access Your AI Workforce | Cyrenza',
      description: 'Log in to your Cyrenza account to access your AI employees, manage tasks, and collaborate with your intelligent workforce.',
      keywords: ['login', 'AI platform access', 'workforce management login'],
    },
    [ROUTES.REGISTER]: {
      title: 'Sign Up - Start Your AI Workforce Journey | Cyrenza',
      description: 'Create your Cyrenza account and deploy specialized AI employees. Transform your business with intelligent automation and AI-powered workforce.',
      keywords: ['sign up', 'AI platform registration', 'start AI workforce', 'business transformation'],
    },

    // Legal
    [ROUTES.TERMS]: {
      title: 'Terms of Service - Cyrenza AI Platform',
      description: 'Terms and conditions for using Cyrenza\'s AI employee platform and services.',
      keywords: ['terms of service', 'platform terms', 'AI service terms'],
    },
    [ROUTES.PRIVACY]: {
      title: 'Privacy Policy - Data Protection | Cyrenza',
      description: 'Learn how Cyrenza protects your data and privacy while you work with AI employees.',
      keywords: ['privacy policy', 'data protection', 'AI platform privacy'],
    },
  };

  return metadataMap[path] || {
    title: 'Cyrenza - AI-Powered Workforce Platform',
    description: 'Transform your business with AI employees that work 24/7.',
    keywords: ['AI workforce', 'digital employees', 'business automation'],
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
 */
export const shouldRedirect = (path: string): string | null => {
  return LEGACY_REDIRECTS[path] || null;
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
      name: 'Cyrenza - AI Employee Platform',
      alternateName: 'Cyrenza AI',
      description: 'Leading AI employee platform with 62 specialized AI knowledge workers for Finance, Legal, Real Estate, Marketing, Insurance & Consulting.',
      foundingDate: '2024',
      industry: 'Artificial Intelligence',
      numberOfEmployees: '1-50',
      knowsAbout: [
        'Artificial Intelligence',
        'AI Employees',
        'Business Automation',
        'Digital Transformation',
        'Knowledge Workers',
        'Enterprise AI'
      ],
      offers: {
        '@type': 'Offer',
        name: 'AI Employee Platform',
        description: 'Specialized AI employees for business operations',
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
      description: '62 specialized AI employees across different business domains',
      numberOfItems: 62,
      itemListElement: [
        {
          '@type': 'SoftwareApplication',
          name: 'Financial AI Employees',
          description: '12 AI specialists for Finance & Investment operations',
          applicationCategory: 'BusinessApplication'
        },
        {
          '@type': 'SoftwareApplication', 
          name: 'Legal AI Employees',
          description: '8 AI specialists for Legal & Compliance operations',
          applicationCategory: 'BusinessApplication'
        },
        {
          '@type': 'SoftwareApplication',
          name: 'Real Estate AI Employees', 
          description: '8 AI specialists for Real Estate operations',
          applicationCategory: 'BusinessApplication'
        }
      ]
    };
  }

  if (path === ROUTES.PRICING) {
    return {
      ...baseStructuredData,
      '@type': 'PriceSpecification',
      name: 'AI Employee Platform Pricing',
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
        'AI Employee Management',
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
