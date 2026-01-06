import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { IndustryAgentsSection } from '@/components/solutions/IndustryAgentsSection';
import { CTASection } from '@/components/landing/CTASection';

const CommercialRealEstatePage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="px-4 py-40">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              Knowledge Work<br />
              <span className="text-gray-400">for Commercial Real Estate</span>
            </h1>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500">
              AI Knowledge Workers that handle asset management, investment analysis, and market research so teams can focus on portfolio growth.
            </p>
          </div>
        </div>
      </div>

      <IndustryAgentsSection 
        industry="Commercial Real Estate" 
        title="Your Commercial Real Estate Team"
        subtitle="10 Specialized AI Knowledge Workers"
      />

      <CTASection 
        title="Ready to maximize your portfolio performance?"
        description="Deploy AI Knowledge Workers to handle lease abstraction, asset analysis, CRE underwriting, capital markets research, and portfolio management — so your team can focus on acquisitions and growth."
        industry="Commercial Real Estate"
      />

      <Footer />
    </div>
  );
};

export default CommercialRealEstatePage;
