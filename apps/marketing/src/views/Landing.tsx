"use client";

import { useEffect } from 'react';
import { useLocation } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { HeroSection } from '@/components/landing/HeroSection';
import { StackedSections } from '@/components/landing/StackedSections';
import { CTASection } from '@/components/landing/CTASection';
import { SEO } from '@/components/SEO';
import { getPageSEO } from '@/config/seoConfig';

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

  return (
    <div className="min-h-screen bg-white">
      <SEO {...homeSEO} />
      <LandingHeader overlay />
      <HeroSection />
      <StackedSections />
      <CTASection
        title="Work with Cyrenza"
        description="Initial access is for principal CRE investors with active acquisition teams and eligible transactions."
        industry="Commercial Real Estate"
        ctaHref="/contact/sales"
        ctaLabel="Request access"
      />
      <Footer />
    </div>
  );
};
