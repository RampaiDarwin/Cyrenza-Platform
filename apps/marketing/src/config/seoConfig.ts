// ========================================
// SEO CONFIGURATION - Updated for New URL Structure
// ========================================
// All canonical URLs updated to match new directory organization

export const seoConfig = {
  // Homepage/Landing
  home: {
    title: "Cyrenza - AI Employee Platform | 62 Specialized AI Knowledge Workers",
    description: "Deploy 62 specialized AI employees across Finance, Legal, Real Estate, Marketing, Insurance & Consulting. Transform your business with AI knowledge workers that work 24/7 - from financial analysis to contract review.",
    keywords: "Cyrenza, Cyrenza AI, AI employees, AI knowledge workers, specialized AI workforce, business automation, digital transformation, AI platform, enterprise AI, AI financial analyst, AI legal assistant, AI marketing specialist, workforce automation",
    canonical: "/",
    structuredData: {
      "@context": "https://schema.org",
      "@type": ["Organization", "SoftwareApplication"],
      "name": "Cyrenza",
      "alternateName": "Cyrenza AI Employee Platform",
      "description": "Leading AI employee platform with 62 specialized AI knowledge workers for Finance, Legal, Real Estate, Marketing, Insurance & Consulting. Deploy AI employees that execute tasks, integrate with business systems, and work 24/7.",
      "url": "https://cyrenza.com",
      "logo": {
        "@type": "ImageObject",
        "url": "https://cyrenza.com/cyrenza-logo.svg",
        "width": 200,
        "height": 50
      },
      "foundingDate": "2024",
      "industry": "Artificial Intelligence",
      "numberOfEmployees": "1-50",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "Web",
      "offers": {
        "@type": "Offer",
        "name": "AI Employee Platform",
        "description": "62 specialized AI employees for business operations",
        "category": "Software as a Service"
      },
      "featureList": [
        "62 Specialized AI Employees",
        "Finance AI Workers", 
        "Legal AI Assistants",
        "Real Estate AI Specialists",
        "Marketing AI Experts",
        "Insurance AI Analysts",
        "Consulting AI Advisors",
        "Task Automation",
        "Workflow Orchestration",
        "Canvas-based Workspace"
      ],
      "sameAs": [
        "https://twitter.com/CyrenzaAI",
        "https://linkedin.com/company/cyrenza"
      ]
    }
  },
  
  // Solutions page
  solutions: {
    title: "AI Employee Solutions | Specialized AI Workers for Every Industry - Cyrenza",
    description: "Discover 62 specialized AI employees across Finance, Legal, Real Estate, Marketing, Insurance & Consulting. Find the perfect AI knowledge workers for your industry and business needs.",
    keywords: "Cyrenza, Cyrenza solutions, AI solutions, industry AI specialists, AI employees by industry, business AI solutions, specialized AI workforce, enterprise AI employees",
    canonical: "/solutions",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Service",
      "name": "AI Employee Solutions",
      "provider": {
        "@type": "Organization",
        "name": "Cyrenza"
      },
      "description": "Specialized AI employees for Finance, Legal, Real Estate, Marketing, Insurance & Consulting industries",
      "serviceType": "AI Workforce Solutions"
    }
  },
  
  // About page - NEW URL
  about: {
    title: "About Cyrenza | Leading AI Employee Platform & Workforce Automation",
    description: "Learn about Cyrenza's mission to transform business operations with 62 specialized AI employees. Discover our vision for the future of AI-powered workforce automation.",
    keywords: "Cyrenza, about Cyrenza, Cyrenza company, AI platform company, workforce automation company, AI employee platform, business transformation AI",
    canonical: "/company/about",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      "mainEntity": {
        "@type": "Organization",
        "name": "Cyrenza",
        "description": "Leading AI employee platform transforming business operations"
      }
    }
  },
  
  // Pricing page - NEW URL
  pricing: {
    title: "Pricing - AI Employee Platform | Flexible Plans for Every Business - Cyrenza",
    description: "Transparent pricing for Cyrenza's AI employees. Choose from flexible plans designed for startups, agencies, enterprises, and e-commerce businesses. Scale your AI workforce as you grow.",
    keywords: "Cyrenza, Cyrenza pricing, AI employee pricing, AI workforce cost, business AI pricing, AI platform plans, digital employee cost",
    canonical: "/company/pricing",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "PriceSpecification",
      "name": "Cyrenza AI Employee Platform Pricing",
      "description": "Flexible pricing plans for AI workforce solutions"
    }
  },
  
  // Features page - NEW URL
  features: {
    title: "Platform Features - AI Employee Capabilities & Workspace | Cyrenza",
    description: "Explore Cyrenza's powerful features: 62 specialized AI employees, canvas-based workspace, task automation, AI collaboration, workflow orchestration, and intelligent business process management.",
    keywords: "Cyrenza, Cyrenza features, AI platform features, AI employee capabilities, business automation features, AI workflow tools, canvas workspace",
    canonical: "/company/features",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": "Cyrenza AI Platform Features",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "Web"
    }
  },
  
  // Blog - NEW URL
  blog: {
    title: "Cyrenza Blog | AI Workforce Insights & Business Transformation",
    description: "Explore insights on AI employees, workforce automation, and business transformation. Learn how specialized AI knowledge workers are revolutionizing industries.",
    keywords: "Cyrenza, Cyrenza blog, AI workforce blog, business transformation insights, AI employee articles, workforce automation news",
    canonical: "/company/blog",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Blog",
      "name": "Cyrenza Blog",
      "description": "Insights on AI employees and business transformation"
    }
  },
  
  // Contact/Talk to Sales - NEW URL
  contact: {
    title: "Contact Cyrenza | Talk to Sales & Get Started with AI Employees",
    description: "Ready to deploy AI employees in your business? Contact Cyrenza's sales team to discuss your needs and get started with specialized AI knowledge workers.",
    keywords: "Cyrenza, contact Cyrenza, Cyrenza contact, talk to sales, AI employee consultation, business AI setup, enterprise AI solutions",
    canonical: "/contact/sales",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "ContactPage",
      "mainEntity": {
        "@type": "Organization",
        "name": "Cyrenza",
        "contactPoint": {
          "@type": "ContactPoint",
          "contactType": "Sales"
        }
      }
    }
  },
  
  // Dashboard/Workspace
  dashboard: {
    title: "Cyrenza Workspace | AI Employee Dashboard & Task Management Platform",
    description: "Access your AI employee workspace. Manage tasks, monitor AI workers, and orchestrate your specialized AI workforce across Finance, Legal, Real Estate, and more.",
    keywords: "AI workspace, AI employee dashboard, task management AI, AI workforce platform, business AI interface",
    canonical: "/app/workspace",
    noIndex: true // Private workspace area
  },
  
  // Authentication pages - NEW URL
  auth: {
    title: "Sign In to Cyrenza | Access Your AI Employee Platform",
    description: "Sign in to your Cyrenza account and access your specialized AI employees. Manage your AI workforce and execute business tasks with intelligent automation.",
    keywords: "cyrenza login, AI platform access, AI employee login, workforce platform signin",
    canonical: "/auth/login",
    noIndex: true // Private auth area
  },
  
  // Demo
  demo: {
    title: "Interactive Demo | Experience Cyrenza AI Employees in Action",
    description: "Try Cyrenza's AI employees with our interactive demo. See how specialized AI knowledge workers can transform your business operations across different industries.",
    keywords: "Cyrenza, Cyrenza demo, AI employee demo, interactive AI demo, AI workforce demonstration, business AI preview",
    canonical: "/demo"
  },
  
  // Legal Pages - NEW URLS
  terms: {
    title: "Terms of Service - Cyrenza AI Platform",
    description: "Terms and conditions for using Cyrenza's AI employee platform and services. Read our terms of service and usage policies.",
    keywords: "terms of service, platform terms, AI service terms, Cyrenza terms",
    canonical: "/legal/terms"
  },
  
  privacy: {
    title: "Privacy Policy - Data Protection | Cyrenza",
    description: "Learn how Cyrenza protects your data and privacy while you work with AI employees. Our commitment to data security and user privacy.",
    keywords: "privacy policy, data protection, AI platform privacy, Cyrenza privacy",
    canonical: "/legal/privacy"
  },
  
  cookies: {
    title: "Cookie Policy - Cyrenza AI Platform",
    description: "Learn about how Cyrenza uses cookies to improve your experience on our AI employee platform.",
    keywords: "cookie policy, cookies, tracking, Cyrenza cookies",
    canonical: "/legal/cookies"
  },
  
  security: {
    title: "Security Policy - Enterprise-Grade Protection | Cyrenza",
    description: "Learn about Cyrenza's enterprise-grade security measures protecting your data and AI employee operations.",
    keywords: "security policy, data security, enterprise security, AI platform security",
    canonical: "/legal/security"
  },
  
  documentation: {
    title: "Documentation - Cyrenza AI Platform User Guide",
    description: "Complete documentation for Cyrenza's AI employee platform. Learn how to deploy and manage your specialized AI workforce.",
    keywords: "documentation, user guide, AI platform docs, Cyrenza help",
    canonical: "/legal/documentation"
  }
};

// Generate page-specific SEO props
export const getPageSEO = (pageKey: keyof typeof seoConfig) => {
  return seoConfig[pageKey];
};
