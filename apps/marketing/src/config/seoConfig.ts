// ========================================
// SEO CONFIGURATION - Updated for New URL Structure
// ========================================
// All canonical URLs updated to match new directory organization

export const seoConfig = {
  // Homepage/Landing
  home: {
    title: "Cyrenza — Professional work for commercial real estate",
    description: "Cyrenza is building a professional work system that connects commercial real estate instructions, evidence, analysis, review, and decisions.",
    keywords: "Cyrenza, commercial real estate professional work, CRE acquisition underwriting, source-connected analysis, acquisition review",
    canonical: "/",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "Cyrenza",
      "legalName": "Cyrenza, Inc.",
      "description": "Cyrenza is building a professional work system for commercial real estate firms.",
      "url": "https://www.cyrenza.com",
      "logo": {
        "@type": "ImageObject",
        "url": "https://www.cyrenza.com/cyrenza-logo.svg",
        "width": 200,
        "height": 50
      },
      "foundingDate": "2024",
      "industry": "Commercial Real Estate",
      "sameAs": ["https://linkedin.com/company/cyrenza-ai"]
    }
  },
  
  // About page - NEW URL
  about: {
    title: "Company | Cyrenza",
    description: "Why Cyrenza is building a professional work system that connects commercial real estate evidence, analysis, review, and human authority.",
    keywords: "Cyrenza, Cyrenza company, commercial real estate professional work",
    canonical: "/company/about",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      "mainEntity": {
        "@type": "Organization",
        "name": "Cyrenza",
        "legalName": "Cyrenza, Inc.",
        "description": "A professional work system for commercial real estate firms."
      }
    }
  },
  
  // Careers page
  careers: {
    title: "Careers | Cyrenza",
    description: "Learn about the institution Cyrenza is building and the people required to build governed professional work for commercial real estate.",
    keywords: "Cyrenza careers, commercial real estate technology careers, professional work systems",
    canonical: "/careers",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Careers — Cyrenza",
      "description": "Learn about careers at Cyrenza.",
      "mainEntity": {
        "@type": "Organization",
        "name": "Cyrenza",
        "legalName": "Cyrenza, Inc.",
        "description": "A professional work system for commercial real estate firms."
      }
    }
  },

  // Our Story page
  story: {
    title: "Our Story | Why We Built Cyrenza — AI for Commercial Real Estate",
    description: "The full story of why we built Cyrenza — how we think about specialisation, the relationship between AI and human judgment, and the production work behind every deal.",
    keywords: "Cyrenza story, why Cyrenza, AI specialization, CRE AI origin, domain-specific AI philosophy",
    canonical: "/company/story",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Our Story — Cyrenza",
      "description": "Why we built Cyrenza and how we think about the future of professional work in commercial real estate."
    }
  },

  // Pricing page - NEW URL
  pricing: {
    title: "Pricing — Cyrenza for Commercial Real Estate",
    description: "Pilot pricing on request. Cyrenza is launching with a small number of CRE design partners — investment teams, REITs, and lenders.",
    keywords: "Cyrenza pricing, CRE AI pricing, AI underwriting cost, pilot pricing",
    canonical: "/company/pricing",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "PriceSpecification",
      "name": "Cyrenza Pricing",
      "description": "Pilot pricing on request for commercial real estate teams"
    }
  },

  // Features page - NEW URL
  features: {
    title: "Features — AI Deal Work for Commercial Real Estate | Cyrenza",
    description: "Explore Cyrenza's capabilities: lease and rent-roll abstraction, underwriting with traceable inputs, cited IC and credit memos, adversarial review, and portfolio monitoring.",
    keywords: "Cyrenza features, CRE AI capabilities, lease abstraction, AI underwriting, cited memos, variance register",
    canonical: "/company/features",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": "Cyrenza Features",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "Web"
    }
  },
  
  // Blog - NEW URL
  blog: {
    title: "Cyrenza Blog | AI for Commercial Real Estate",
    description: "Insights on AI for commercial real estate — underwriting, lease abstraction, cited memos, and how investment teams, REITs, and lenders put AI to work on real deals.",
    keywords: "Cyrenza blog, CRE AI insights, AI underwriting articles, commercial real estate AI",
    canonical: "/company/blog",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Blog",
      "name": "Cyrenza Blog",
      "description": "Insights on AI for commercial real estate deal work"
    }
  },
  
  // Contact/Talk to Sales - NEW URL
  contact: {
    title: "Request access | Cyrenza",
    description: "Request access to a measured Cyrenza design partnership for eligible commercial real estate acquisition assignments.",
    keywords: "Cyrenza request access, CRE design partner, acquisition underwriting reconstruction",
    canonical: "/contact/sales",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "ContactPage",
      "mainEntity": {
        "@type": "Organization",
        "name": "Cyrenza",
        "contactPoint": {
          "@type": "ContactPoint",
          "contactType": "Design partnerships"
        }
      }
    }
  },
  
  // Dashboard/Workspace
  dashboard: {
    title: "Cyrenza Workspace",
    description: "Access your Cyrenza workspace and governed commercial real estate work.",
    keywords: "Cyrenza workspace, commercial real estate work",
    canonical: "/app/workspace",
    noIndex: true // Private workspace area
  },
  
  // Authentication pages - NEW URL
  auth: {
    title: "Sign In to Cyrenza",
    description: "Sign in to your Cyrenza account.",
    keywords: "cyrenza login, Cyrenza sign in",
    canonical: "/auth/login",
    noIndex: true // Private auth area
  },
  
  // Demo
  demo: {
    title: "Cyrenza Demonstration",
    description: "A demonstration of source-connected commercial real estate work in Cyrenza.",
    keywords: "Cyrenza demonstration, commercial real estate underwriting",
    canonical: "/demo"
  },
  
  // Legal Pages - NEW URLS
  terms: {
    title: "Website Terms of Use | Cyrenza",
    description: "The terms governing access to and use of Cyrenza’s public website.",
    keywords: "Cyrenza terms of use, website terms",
    canonical: "/legal/terms"
  },
  
  privacy: {
    title: "Privacy Policy | Cyrenza",
    description: "How Cyrenza collects, uses, discloses, retains, and protects personal data.",
    keywords: "Cyrenza privacy policy, website privacy",
    canonical: "/legal/privacy"
  },
  
  cookies: {
    title: "Cookie Policy | Cyrenza",
    description: "How Cyrenza uses cookies and similar technologies on its public website.",
    keywords: "Cyrenza cookie policy, website cookies",
    canonical: "/legal/cookies"
  },

  aiPolicy: {
    title: "Professional Authority and AI Policy | Cyrenza",
    description: "How Cyrenza approaches AI, evidence, deterministic methods, professional review, and human authority.",
    keywords: "Cyrenza AI policy, professional authority, human review",
    canonical: "/legal/ai-policy"
  },
  
  security: {
    title: "Security Information | Cyrenza",
    description: "Security information for Cyrenza engagements is provided within the applicable engagement process.",
    keywords: "Cyrenza security information",
    canonical: "/legal/security"
  },
  
  documentation: {
    title: "Documentation | Cyrenza",
    description: "Documentation for Cyrenza is provided to authorized users within the applicable engagement.",
    keywords: "Cyrenza documentation",
    canonical: "/legal/documentation"
  }
};

// Generate page-specific SEO props
export const getPageSEO = (pageKey: keyof typeof seoConfig) => {
  return seoConfig[pageKey];
};
