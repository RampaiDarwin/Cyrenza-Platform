// ========================================
// SEO CONFIGURATION - Updated for New URL Structure
// ========================================
// All canonical URLs updated to match new directory organization

export const seoConfig = {
  // Homepage/Landing
  home: {
    title: "Cyrenza - AI Knowledge Worker Platform | 80 Specialized Knowledge Workers",
    description: "Deploy 80 specialized AI Knowledge Workers across Finance, Legal, Real Estate, Marketing, Insurance, Consulting, Business & Commercial Real Estate. Transform your business with Knowledge Workers that work 24/7 - from financial analysis to contract review.",
    keywords: "Cyrenza, Cyrenza AI, Knowledge Workers, AI knowledge workers, specialized AI workforce, business automation, digital transformation, AI platform, enterprise AI, AI financial analyst, AI legal assistant, AI marketing specialist, workforce automation",
    canonical: "/",
    structuredData: {
      "@context": "https://schema.org",
      "@type": ["Organization", "SoftwareApplication"],
      "name": "Cyrenza",
      "alternateName": "Cyrenza Knowledge Worker Platform",
      "description": "Leading AI Knowledge Worker platform with 80 specialized Knowledge Workers across 8 industries: Finance, Legal, Real Estate, Marketing, Insurance, Consulting, Business & Commercial Real Estate. Deploy Knowledge Workers that execute tasks, integrate with business systems, and work 24/7.",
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
        "name": "AI Knowledge Worker Platform",
        "description": "80 specialized Knowledge Workers for business operations",
        "category": "Software as a Service"
      },
      "featureList": [
        "80 Specialized Knowledge Workers",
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
    title: "AI Knowledge Worker Solutions | Specialized Workers for Every Industry - Cyrenza",
    description: "Discover 80 specialized Knowledge Workers across 8 industries: Finance, Legal, Real Estate, Marketing, Insurance, Consulting, Business & Commercial Real Estate. Find the perfect Knowledge Workers for your industry and business needs.",
    keywords: "Cyrenza, Cyrenza solutions, AI solutions, industry AI specialists, Knowledge Workers by industry, business AI solutions, specialized AI workforce, enterprise Knowledge Workers",
    canonical: "/solutions",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Service",
      "name": "Knowledge Worker Solutions",
      "provider": {
        "@type": "Organization",
        "name": "Cyrenza"
      },
      "description": "Specialized Knowledge Workers for Finance, Legal, Real Estate, Marketing, Insurance & Consulting industries",
      "serviceType": "AI Workforce Solutions"
    }
  },
  
  // About page - NEW URL
  about: {
    title: "About Cyrenza | Leading AI Knowledge Worker Platform & Workforce Automation",
    description: "Learn about Cyrenza's mission to transform business operations with 80 specialized Knowledge Workers. Discover our vision for the future of AI-powered workforce automation.",
    keywords: "Cyrenza, about Cyrenza, Cyrenza company, AI platform company, workforce automation company, Knowledge Worker platform, business transformation AI",
    canonical: "/company/about",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      "mainEntity": {
        "@type": "Organization",
        "name": "Cyrenza",
        "description": "Leading Knowledge Worker platform transforming business operations"
      }
    }
  },
  
  // Pricing page - NEW URL
  pricing: {
    title: "Pricing - Knowledge Worker Platform | Flexible Plans for Every Business - Cyrenza",
    description: "Transparent pricing for Cyrenza's Knowledge Workers. Choose from flexible plans designed for startups, agencies, enterprises, and e-commerce businesses. Scale your AI workforce as you grow.",
    keywords: "Cyrenza, Cyrenza pricing, Knowledge Worker pricing, AI workforce cost, business AI pricing, AI platform plans, digital workforce cost",
    canonical: "/company/pricing",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "PriceSpecification",
      "name": "Cyrenza Knowledge Worker Platform Pricing",
      "description": "Flexible pricing plans for AI workforce solutions"
    }
  },
  
  // Features page - NEW URL
  features: {
    title: "Platform Features - Knowledge Worker Capabilities & Workspace | Cyrenza",
    description: "Explore Cyrenza's powerful features: 80 specialized Knowledge Workers, canvas-based workspace, task automation, AI collaboration, workflow orchestration, and intelligent business process management.",
    keywords: "Cyrenza, Cyrenza features, AI platform features, Knowledge Worker capabilities, business automation features, AI workflow tools, canvas workspace",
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
    description: "Explore insights on Knowledge Workers, workforce automation, and business transformation. Learn how specialized AI knowledge workers are revolutionizing industries.",
    keywords: "Cyrenza, Cyrenza blog, AI workforce blog, business transformation insights, Knowledge Worker articles, workforce automation news",
    canonical: "/company/blog",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Blog",
      "name": "Cyrenza Blog",
      "description": "Insights on Knowledge Workers and business transformation"
    }
  },
  
  // Contact/Talk to Sales - NEW URL
  contact: {
    title: "Contact Cyrenza | Talk to Sales & Get Started with Knowledge Workers",
    description: "Ready to deploy Knowledge Workers in your business? Contact Cyrenza's sales team to discuss your needs and get started with specialized Knowledge Workers.",
    keywords: "Cyrenza, contact Cyrenza, Cyrenza contact, talk to sales, Knowledge Worker consultation, business AI setup, enterprise AI solutions",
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
    title: "Cyrenza Workspace | Knowledge Worker Dashboard & Task Management Platform",
    description: "Access your Knowledge Worker workspace. Manage tasks, monitor AI workers, and orchestrate your specialized AI workforce across Finance, Legal, Real Estate, and more.",
    keywords: "AI workspace, Knowledge Worker dashboard, task management AI, AI workforce platform, business AI interface",
    canonical: "/app/workspace",
    noIndex: true // Private workspace area
  },
  
  // Authentication pages - NEW URL
  auth: {
    title: "Sign In to Cyrenza | Access Your Knowledge Worker Platform",
    description: "Sign in to your Cyrenza account and access your specialized Knowledge Workers. Manage your AI workforce and execute business tasks with intelligent automation.",
    keywords: "cyrenza login, AI platform access, Knowledge Worker login, workforce platform signin",
    canonical: "/auth/login",
    noIndex: true // Private auth area
  },
  
  // Demo
  demo: {
    title: "Interactive Demo | Experience Cyrenza Knowledge Workers in Action",
    description: "Try Cyrenza's Knowledge Workers with our interactive demo. See how specialized Knowledge Workers can transform your business operations across different industries.",
    keywords: "Cyrenza, Cyrenza demo, Knowledge Worker demo, interactive AI demo, AI workforce demonstration, business AI preview",
    canonical: "/demo"
  },
  
  // Legal Pages - NEW URLS
  terms: {
    title: "Terms of Service - Cyrenza AI Platform",
    description: "Terms and conditions for using Cyrenza's Knowledge Worker platform and services. Read our terms of service and usage policies.",
    keywords: "terms of service, platform terms, AI service terms, Cyrenza terms",
    canonical: "/legal/terms"
  },
  
  privacy: {
    title: "Privacy Policy - Data Protection | Cyrenza",
    description: "Learn how Cyrenza protects your data and privacy while you work with Knowledge Workers. Our commitment to data security and user privacy.",
    keywords: "privacy policy, data protection, AI platform privacy, Cyrenza privacy",
    canonical: "/legal/privacy"
  },
  
  cookies: {
    title: "Cookie Policy - Cyrenza AI Platform",
    description: "Learn about how Cyrenza uses cookies to improve your experience on our Knowledge Worker platform.",
    keywords: "cookie policy, cookies, tracking, Cyrenza cookies",
    canonical: "/legal/cookies"
  },
  
  security: {
    title: "Security Policy - Enterprise-Grade Protection | Cyrenza",
    description: "Learn about Cyrenza's enterprise-grade security measures protecting your data and Knowledge Worker operations.",
    keywords: "security policy, data security, enterprise security, AI platform security",
    canonical: "/legal/security"
  },
  
  documentation: {
    title: "Documentation - Cyrenza AI Platform User Guide",
    description: "Complete documentation for Cyrenza's Knowledge Worker Platform. Learn how to deploy and manage your specialized Knowledge Workers.",
    keywords: "documentation, user guide, AI platform docs, Cyrenza help",
    canonical: "/legal/documentation"
  }
};

// Generate page-specific SEO props
export const getPageSEO = (pageKey: keyof typeof seoConfig) => {
  return seoConfig[pageKey];
};
