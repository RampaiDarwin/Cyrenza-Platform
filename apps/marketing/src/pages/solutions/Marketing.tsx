import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { IndustryAgentsSection } from '@/components/solutions/IndustryAgentsSection';
import { CTASection } from '@/components/landing/CTASection';

const MarketingPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="px-4 py-40">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              Knowledge Work<br />
              <span className="text-gray-400">for Marketing</span>
            </h1>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500">
              AI Knowledge Workers that handle campaigns, analytics, and content so marketers can focus on creativity.
            </p>
          </div>
        </div>
      </div>

      <IndustryAgentsSection 
        industry="Marketing" 
        title="Your Marketing Operations Team"
        subtitle="10 Specialized AI Knowledge Workers"
      />

      <CTASection 
        title="Ready to amplify your marketing impact?"
        description="Deploy AI Knowledge Workers to handle brand strategy, content analysis, campaign optimization, performance reporting, and customer journey insights — so your team can focus on creative strategy."
        industry="Marketing"
      />

      <Footer />
    </div>
  );
};

export default MarketingPage;
