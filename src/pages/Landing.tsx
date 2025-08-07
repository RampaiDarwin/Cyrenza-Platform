import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { HeroSection } from '@/components/landing/HeroSection';
import { AIEmployeesSection } from '@/components/landing/AIEmployeesSection';
import { StatsSection } from '@/components/landing/StatsSection';
import { SolutionsSection } from '@/components/landing/SolutionsSection';
import { CTASection } from '@/components/landing/CTASection';
import { FAQSection } from '@/components/landing/FAQSection';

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

  return (
    <div className="min-h-screen bg-background">
      <LandingHeader />
      <HeroSection />
      <AIEmployeesSection />
      <StatsSection />
      <SolutionsSection />
      <CTASection />
      <FAQSection />
      <Footer />
    </div>
  );
};
