// ========================================
// SEO CONFIGURATION - Updated for New URL Structure
// ========================================
// All canonical URLs updated to match new directory organization

export const seoConfig = {
  // Homepage/Landing
  home: {
    title: "Cyrenza — Vertical AI Knowledge Workers | Purpose-Built for 8 Industries",
    description: "160 AI Knowledge Workers purpose-built across 8 industries — Finance, Legal, Insurance, Residential Real Estate, Commercial Real Estate, Marketing, Consulting & Business. Not chatbots that answer questions — specialists that execute complete domain workflows.",
    keywords: "Cyrenza, vertical AI, industry-specific AI, AI for finance, AI for legal, AI for real estate, AI for insurance, AI for marketing, AI for consulting, purpose-built AI, domain-specific AI Knowledge Workers, vertical AI workforce",
    canonical: "/",
    structuredData: {
      "@context": "https://schema.org",
      "@type": ["Organization", "SoftwareApplication"],
      "name": "Cyrenza",
      "alternateName": "Cyrenza Vertical AI",
      "description": "160 AI Knowledge Workers purpose-built across 8 industries: Finance, Legal, Insurance, Residential Real Estate, Commercial Real Estate, Marketing, Consulting & Business. Specialists that execute complete domain workflows — not chatbots, not copilots.",
      "url": "https://www.cyrenza.com",
      "logo": {
        "@type": "ImageObject",
        "url": "https://www.cyrenza.com/cyrenza-logo.svg",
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
        "name": "Vertical AI Knowledge Workers",
        "description": "Purpose-built AI specialists for Finance, Legal, Real Estate, Insurance, Marketing, Consulting, Business & Commercial Real Estate",
        "category": "Software as a Service"
      },
      "featureList": [
        "160 Specialized Knowledge Workers",
        "8 Industry Verticals",
        "Finance AI Workers", 
        "Legal AI Specialists",
        "Insurance AI Analysts",
        "Residential Real Estate AI Workers",
        "Commercial Real Estate AI Workers",
        "Marketing AI Experts",
        "Consulting AI Advisors",
        "Business Operations AI Workers",
        "Complete Domain Workflow Execution",
        "Enterprise-Grade Security"
      ],
      "sameAs": [
        "https://twitter.com/CyrenzaAI",
        "https://linkedin.com/company/cyrenza"
      ]
    }
  },
  
  // About page - NEW URL
  about: {
    title: "About Cyrenza | Vertical AI Knowledge Workers for Every Industry",
    description: "Cyrenza builds AI Knowledge Workers purpose-built for each industry vertical — not one generic tool adapted everywhere, but dedicated specialists engineered with domain-native expertise.",
    keywords: "Cyrenza, about Cyrenza, vertical AI company, industry-specific AI, purpose-built AI Knowledge Workers, domain-specific AI",
    canonical: "/company/about",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      "mainEntity": {
        "@type": "Organization",
        "name": "Cyrenza",
        "description": "Vertical AI Knowledge Workers purpose-built for Finance, Legal, Real Estate, Insurance, Marketing & Consulting"
      }
    }
  },
  
  // Careers page
  careers: {
    title: "Careers — Build the Future of Professional AI | Cyrenza",
    description: "Join the team building AI Knowledge Workers purpose-built for finance, legal, real estate, insurance, consulting, marketing, and business operations. No open roles yet — sign up to be notified.",
    keywords: "Cyrenza careers, AI jobs, vertical AI careers, AI Knowledge Worker team, join Cyrenza, AI engineering jobs, domain AI careers",
    canonical: "/careers",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Careers — Cyrenza",
      "description": "Join the team building AI Knowledge Workers purpose-built for professional industries.",
      "mainEntity": {
        "@type": "Organization",
        "name": "Cyrenza",
        "description": "Vertical AI Knowledge Workers for Finance, Legal, Real Estate, Insurance, Marketing & Consulting"
      }
    }
  },

  // Our Story page
  story: {
    title: "Our Story | Why We Built Cyrenza — Vertical AI for Professional Work",
    description: "The full story of why we built Cyrenza — how we think about specialization, the relationship between AI and human judgment, and the future of professional work within each industry vertical.",
    keywords: "Cyrenza story, why Cyrenza, AI specialization, vertical AI origin, domain-specific AI philosophy, professional AI Knowledge Workers",
    canonical: "/company/story",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Our Story — Cyrenza",
      "description": "Why we built Cyrenza and how we think about the future of professional work within each industry vertical."
    }
  },

  // Pricing page - NEW URL
  pricing: {
    title: "Pricing — Vertical AI Knowledge Workers | Plans by Industry Need - Cyrenza",
    description: "Transparent pricing for Cyrenza's industry-specific AI Knowledge Workers. Choose plans built for your vertical — Finance, Legal, Real Estate, Insurance, Marketing, or Consulting.",
    keywords: "Cyrenza pricing, vertical AI pricing, industry AI cost, AI Knowledge Worker plans, AI for finance pricing, AI for legal pricing",
    canonical: "/company/pricing",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "PriceSpecification",
      "name": "Cyrenza Vertical AI Knowledge Worker Pricing",
      "description": "Pricing plans for industry-specific AI Knowledge Workers"
    }
  },
  
  // Features page - NEW URL
  features: {
    title: "Features — Industry-Native AI Capabilities & Workspace | Cyrenza",
    description: "Explore Cyrenza's vertical AI capabilities: 160 purpose-built Knowledge Workers across 8 industries, domain-specific reasoning, sector-native workflows, and industry-aligned task execution.",
    keywords: "Cyrenza features, vertical AI capabilities, industry-specific AI features, domain-native AI, sector-specific Knowledge Workers",
    canonical: "/company/features",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": "Cyrenza Vertical AI Features",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "Web"
    }
  },
  
  // Blog - NEW URL
  blog: {
    title: "Cyrenza Blog | Vertical AI Insights for Finance, Legal, Real Estate & More",
    description: "Industry-specific insights on how vertical AI Knowledge Workers are transforming Finance, Legal, Real Estate, Insurance, Marketing & Consulting from within.",
    keywords: "Cyrenza blog, vertical AI insights, AI for finance blog, AI for legal insights, industry-specific AI articles, vertical AI Knowledge Workers",
    canonical: "/company/blog",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Blog",
      "name": "Cyrenza Blog",
      "description": "Insights on vertical AI Knowledge Workers and industry-specific intelligence"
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
    description: "Access your industry-specific Knowledge Worker workspace. Manage tasks and monitor AI specialists purpose-built for your vertical.",
    keywords: "AI workspace, Knowledge Worker dashboard, vertical AI workspace, industry-specific AI interface",
    canonical: "/app/workspace",
    noIndex: true // Private workspace area
  },
  
  // Authentication pages - NEW URL
  auth: {
    title: "Sign In to Cyrenza | Access Your Knowledge Worker Platform",
    description: "Sign in to your Cyrenza account and access your industry-specific Knowledge Workers. Execute domain-native tasks with AI specialists built for your vertical.",
    keywords: "cyrenza login, AI Knowledge Worker access, Cyrenza sign in",
    canonical: "/auth/login",
    noIndex: true // Private auth area
  },
  
  // Demo
  demo: {
    title: "Interactive Demo | Experience Cyrenza Knowledge Workers in Action",
    description: "Try Cyrenza's Knowledge Workers with our interactive demo. See how purpose-built, industry-native Knowledge Workers execute real workflows within each vertical.",
    keywords: "Cyrenza demo, Knowledge Worker demo, interactive AI demo, vertical AI demonstration, industry-specific AI preview",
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
    title: "Documentation — Cyrenza AI Knowledge Worker Guide",
    description: "Complete documentation for Cyrenza's vertical AI Knowledge Workers. Learn how to work with industry-specific specialists built for your vertical.",
    keywords: "documentation, user guide, Cyrenza Knowledge Workers docs, Cyrenza help",
    canonical: "/legal/documentation"
  }
};

// Generate page-specific SEO props
export const getPageSEO = (pageKey: keyof typeof seoConfig) => {
  return seoConfig[pageKey];
};
