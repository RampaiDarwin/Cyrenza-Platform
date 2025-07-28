import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { HeroSection } from '@/components/landing/HeroSection';
import { AIEmployeesSection } from '@/components/landing/AIEmployeesSection';
import { StatsSection } from '@/components/landing/StatsSection';
import { SolutionsSection } from '@/components/landing/SolutionsSection';
import { CTASection } from '@/components/landing/CTASection';
import { FAQSection } from '@/components/landing/FAQSection';

export const Landing: React.FC = () => {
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
