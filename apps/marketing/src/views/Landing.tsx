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
      description: 'Vertical AI Knowledge Workers purpose-built for 8 industries: Finance, Legal, Real Estate, Insurance, Marketing, Consulting, Business & Commercial Real Estate — 160 dedicated specialists that execute complete domain workflows',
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
      name: 'Cyrenza — Vertical AI Knowledge Workers',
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
        title="Specialists in your industry. Ready to work."
        description="160 specialists across eight professional industries, each one trained inside the workflows that industry actually runs. The next task your team assigns is already understood."
      />
      <FAQSection />
      <Footer />
    </div>
  );
};
