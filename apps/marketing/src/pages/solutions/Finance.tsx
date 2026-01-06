import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { IndustryAgentsSection } from '@/components/solutions/IndustryAgentsSection';
import { CTASection } from '@/components/landing/CTASection';

const FinancePage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="px-4 py-40">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              Knowledge Work<br />
              <span className="text-gray-400">for Finance</span>
            </h1>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500">
              AI Knowledge Workers that handle analysis, reporting, and forecasting so your team can focus on decisions.
            </p>
          </div>
        </div>
      </div>

      <IndustryAgentsSection 
        industry="Finance" 
        title="Your Finance Operations Team"
        subtitle="10 Specialized AI Knowledge Workers"
      />

      <CTASection 
        title="Ready to supercharge your finance team?"
        description="Deploy AI Knowledge Workers to handle valuation modeling, FP&A reporting, credit analysis, treasury operations, and financial forecasting — so your team can focus on strategic decisions."
        industry="Finance"
      />

      <Footer />
    </div>
  );
};

export default FinancePage;
