// ========================================
// SEO CONFIGURATION - Updated for New URL Structure
// ========================================
// All canonical URLs updated to match new directory organization

export const seoConfig = {
  // Homepage/Landing
  home: {
    title: "Cyrenza — The AI platform for commercial real estate",
    description: "Cyrenza turns deal documents into cited, signable investment and credit memos — every figure traced to its source. Built for CRE investment teams, REITs, and lenders.",
    keywords: "Cyrenza, AI for commercial real estate, CRE AI platform, AI underwriting, lease abstraction AI, rent roll analysis, investment committee memo, credit memo, CRE due diligence, REIT AI, CRE lending AI",
    canonical: "/",
    structuredData: {
      "@context": "https://schema.org",
      "@type": ["Organization", "SoftwareApplication"],
      "name": "Cyrenza",
      "alternateName": "Cyrenza AI",
      "description": "The AI platform for commercial real estate. Cyrenza turns deal documents — rent rolls, leases, operating statements — into investment and credit memos a committee can sign, every figure traced to its source.",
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
        "name": "Cyrenza for commercial real estate",
        "description": "Deal-document abstraction, underwriting, IC and credit memos, and portfolio monitoring for CRE investment teams, REITs, and lenders",
        "category": "Software as a Service"
      },
      "featureList": [
        "Lease & rent-roll abstraction with source citations",
        "Deal underwriting — NOI, DSCR, debt yield, IRR with traceable inputs",
        "Investment committee & credit memo drafting",
        "Adversarial review before delivery",
        "Variance register for conflicting sources",
        "Covenant, expiry & portfolio monitoring",
        "Enterprise-grade security with per-tenant isolation"
      ],
      "sameAs": [
        "https://twitter.com/CyrenzaAI",
        "https://linkedin.com/company/cyrenza"
      ]
    }
  },
  
  // About page - NEW URL
  about: {
    title: "About Cyrenza | The AI Platform for Commercial Real Estate",
    description: "Cyrenza builds AI deal specialists for commercial real estate — not one generic tool adapted everywhere, but a platform engineered for the documents, models, and memos CRE firms actually run on.",
    keywords: "Cyrenza, about Cyrenza, AI for commercial real estate, CRE AI company, purpose-built AI, domain-specific AI",
    canonical: "/company/about",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      "mainEntity": {
        "@type": "Organization",
        "name": "Cyrenza",
        "description": "The AI platform for commercial real estate — built for investment teams, REITs, and lenders"
      }
    }
  },
  
  // Careers page
  careers: {
    title: "Careers — Build the AI Platform for Commercial Real Estate | Cyrenza",
    description: "Join the team building the AI platform for commercial real estate — deal documents in, cited and signable memos out. No open roles yet — sign up to be notified.",
    keywords: "Cyrenza careers, AI jobs, CRE AI careers, join Cyrenza, AI engineering jobs, real estate technology jobs",
    canonical: "/careers",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Careers — Cyrenza",
      "description": "Join the team building the AI platform for commercial real estate.",
      "mainEntity": {
        "@type": "Organization",
        "name": "Cyrenza",
        "description": "The AI platform for commercial real estate — built for investment teams, REITs, and lenders"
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
    title: "Contact Cyrenza | Request a Pilot Memo",
    description: "Send us a rent roll. Get back a cited memo. Contact Cyrenza to discuss a pilot for your investment team, REIT, or lending desk.",
    keywords: "Cyrenza, contact Cyrenza, request a pilot memo, talk to sales, CRE AI pilot, enterprise AI solutions",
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
    title: "Cyrenza Workspace | Deal Dashboard & Task Management Platform",
    description: "Access your Cyrenza workspace. Assign deal work, review cited memos, and monitor specialists built for commercial real estate.",
    keywords: "AI workspace, deal dashboard, CRE AI workspace",
    canonical: "/app/workspace",
    noIndex: true // Private workspace area
  },
  
  // Authentication pages - NEW URL
  auth: {
    title: "Sign In to Cyrenza",
    description: "Sign in to your Cyrenza account — the AI platform for commercial real estate.",
    keywords: "cyrenza login, Cyrenza sign in",
    canonical: "/auth/login",
    noIndex: true // Private auth area
  },
  
  // Demo
  demo: {
    title: "Interactive Demo | See Cyrenza Run a Deal",
    description: "See Cyrenza take deal documents through abstraction, underwriting, and a cited memo — every figure traced to its source.",
    keywords: "Cyrenza demo, CRE AI demo, interactive AI demo, underwriting demo",
    canonical: "/demo"
  },
  
  // Legal Pages - NEW URLS
  terms: {
    title: "Terms of Service - Cyrenza AI Platform",
    description: "Terms and conditions for using the Cyrenza platform and services. Read our terms of service and usage policies.",
    keywords: "terms of service, platform terms, AI service terms, Cyrenza terms",
    canonical: "/legal/terms"
  },
  
  privacy: {
    title: "Privacy Policy - Data Protection | Cyrenza",
    description: "Learn how Cyrenza protects your data and privacy. Our commitment to data security and user privacy.",
    keywords: "privacy policy, data protection, AI platform privacy, Cyrenza privacy",
    canonical: "/legal/privacy"
  },
  
  cookies: {
    title: "Cookie Policy - Cyrenza AI Platform",
    description: "Learn about how Cyrenza uses cookies to improve your experience on the platform.",
    keywords: "cookie policy, cookies, tracking, Cyrenza cookies",
    canonical: "/legal/cookies"
  },
  
  security: {
    title: "Security Policy - Enterprise-Grade Protection | Cyrenza",
    description: "Learn about Cyrenza's enterprise-grade security measures protecting your data and deal documents.",
    keywords: "security policy, data security, enterprise security, AI platform security",
    canonical: "/legal/security"
  },
  
  documentation: {
    title: "Documentation — Cyrenza Platform Guide",
    description: "Complete documentation for the Cyrenza platform. Learn how to run deal documents through abstraction, underwriting, memos, and monitoring.",
    keywords: "documentation, user guide, Cyrenza docs, Cyrenza help",
    canonical: "/legal/documentation"
  }
};

// Generate page-specific SEO props
export const getPageSEO = (pageKey: keyof typeof seoConfig) => {
  return seoConfig[pageKey];
};
