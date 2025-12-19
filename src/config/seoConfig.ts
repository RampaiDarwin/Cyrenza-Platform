// SEO Configuration for different pages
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
  
  // About page
  about: {
    title: "About Cyrenza | Leading AI Employee Platform & Workforce Automation",
    description: "Learn about Cyrenza's mission to transform business operations with 62 specialized AI employees. Discover our vision for the future of AI-powered workforce automation.",
    keywords: "Cyrenza, about Cyrenza, Cyrenza company, AI platform company, workforce automation company, AI employee platform, business transformation AI",
    canonical: "/about",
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
  
  // Contact/Talk to Sales
  contact: {
    title: "Contact Cyrenza | Talk to Sales & Get Started with AI Employees",
    description: "Ready to deploy AI employees in your business? Contact Cyrenza's sales team to discuss your needs and get started with specialized AI knowledge workers.",
    keywords: "Cyrenza, contact Cyrenza, Cyrenza contact, talk to sales, AI employee consultation, business AI setup, enterprise AI solutions",
    canonical: "/contact",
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
  
  // Authentication pages
  auth: {
    title: "Sign In to Cyrenza | Access Your AI Employee Platform",
    description: "Sign in to your Cyrenza account and access your specialized AI employees. Manage your AI workforce and execute business tasks with intelligent automation.",
    keywords: "cyrenza login, AI platform access, AI employee login, workforce platform signin",
    canonical: "/auth",
    noIndex: true // Private auth area
  },
  
  // Demo
  demo: {
    title: "Interactive Demo | Experience Cyrenza AI Employees in Action",
    description: "Try Cyrenza's AI employees with our interactive demo. See how specialized AI knowledge workers can transform your business operations across different industries.",
    keywords: "Cyrenza, Cyrenza demo, AI employee demo, interactive AI demo, AI workforce demonstration, business AI preview",
    canonical: "/demo"
  },
  
  // Blog
  blog: {
    title: "Cyrenza Blog | AI Workforce Insights & Business Transformation",
    description: "Explore insights on AI employees, workforce automation, and business transformation. Learn how specialized AI knowledge workers are revolutionizing industries.",
    keywords: "Cyrenza, Cyrenza blog, AI workforce blog, business transformation insights, AI employee articles, workforce automation news",
    canonical: "/blog"
  }
};

// Generate page-specific SEO props
export const getPageSEO = (pageKey: keyof typeof seoConfig) => {
  return seoConfig[pageKey];
};
