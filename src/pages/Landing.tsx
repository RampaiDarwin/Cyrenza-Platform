import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { HeroSection } from '@/components/landing/HeroSection';
import { AIEmployeesSection } from '@/components/landing/AIEmployeesSection';
import { StatsSection } from '@/components/landing/StatsSection';
import { SolutionsSection } from '@/components/landing/SolutionsSection';
import { CTASection } from '@/components/landing/CTASection';
import { FAQSection } from '@/components/landing/FAQSection';
import { SEO } from '@/components/SEO';
import { getPageSEO } from '@/config/seoConfig';

export const Landing: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, loading } = useAuthStore();

  // Auto-redirect authenticated users to workspace (but allow staying on landing if explicitly requested)
  useEffect(() => {
    if (!loading && isAuthenticated) {
      // Check if user explicitly wants to stay on landing page via navigation state
      const stayOnLanding = location.state?.stayOnLanding === true;
      
      if (!stayOnLanding) {
        console.log(' User is authenticated, redirecting to workspace');
        navigate('/app/workspace', { replace: true });
      } else {
        console.log('🏠 User explicitly navigated to landing page, staying here');
      }
    }
  }, [isAuthenticated, loading, navigate, location.state]);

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
