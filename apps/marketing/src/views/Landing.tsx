"use client";

import { useEffect } from 'react';
import { useLocation } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { HeroSection } from '@/components/landing/HeroSection';
import { StackedSections } from '@/components/landing/StackedSections';
import { CTASection } from '@/components/landing/CTASection';
import { FAQSection } from '@/components/landing/FAQSection';
import { SEO } from '@/components/SEO';
import { getPageSEO } from '@/config/seoConfig';
import { 
  generateOrganizationSchema,
  generateWebSiteSchema,
  generateSoftwareApplicationSchema,
  generateSiteNavigationSchema
} from '@/utils/richSnippets';

export const Landing: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    // Handle hash navigation when component mounts or location changes
    if (location.hash) {
      const sectionId = location.hash.replace('#', '');
      const element = document.getElementById(sectionId);
      if (element) {
        // Small delay to ensure the page is fully rendered
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      }
    }
  }, [location.hash]);

  const homeSEO = getPageSEO('home');

  // Generate comprehensive structured data for homepage
  const structuredDataSchemas = [
    generateOrganizationSchema({
      name: 'Cyrenza',
      url: 'https://www.cyrenza.com',
      logo: 'https://www.cyrenza.com/cyrenza-logo.svg',
      description: 'The AI platform for commercial real estate — Cyrenza turns deal documents into cited, signable investment and credit memos, every figure traced to its source. Built for CRE investment teams, REITs, and lenders.',
      foundingDate: '2024',
      sameAs: [
        'https://twitter.com/CyrenzaAI',
        'https://linkedin.com/company/cyrenza'
      ],
      contactPoint: [
        {
          '@type': 'ContactPoint',
          contactType: 'sales',
          email: 'sales@cyrenza.com',
          areaServed: 'Worldwide',
          availableLanguage: ['English']
        }
      ]
    }),
    generateWebSiteSchema({
      name: 'Cyrenza — The AI platform for commercial real estate',
      url: 'https://www.cyrenza.com',
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: 'https://www.cyrenza.com/search?q={search_term_string}'
        },
        'query-input': 'required name=search_term_string'
      }
    }),
    generateSoftwareApplicationSchema(),
    generateSiteNavigationSchema()
  ];

  return (
    <div className="min-h-screen bg-white">
      <SEO {...homeSEO} structuredData={structuredDataSchemas} />
      <LandingHeader />
      <HeroSection />
      <StackedSections />
      <CTASection
        showSecurity
        title="Built for the people who sign."
        description="Cyrenza is launching with commercial real estate investment teams, REITs, and property-finance lenders. We take a small number of design partners — your deals, your standards, a memo you can defend."
        industry="Commercial Real Estate"
        ctaHref="/contact/sales"
        ctaLabel="Request a pilot memo"
      />
      <FAQSection />
      <Footer />
    </div>
  );
};
