import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { IndustryAgentsSection } from '@/components/solutions/IndustryAgentsSection';
import { CTASection } from '@/components/landing/CTASection';

const InsurancePage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="px-4 py-40">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              Knowledge Work<br />
              <span className="text-gray-400">for Insurance</span>
            </h1>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500">
              AI Knowledge Workers that handle underwriting, claims, and compliance so your team can focus on policyholders.
            </p>
          </div>
        </div>
      </div>

      <IndustryAgentsSection 
        industry="Insurance" 
        title="Your Insurance Operations Team"
        subtitle="10 Specialized AI Knowledge Workers"
      />

      <CTASection 
        title="Ready to modernize your insurance operations?"
        description="Deploy AI Knowledge Workers to handle claims processing, underwriting research, policy review, fraud detection, and actuarial modeling — so your team can focus on policyholders."
        industry="Insurance"
      />

      <Footer />
    </div>
  );
};

export default InsurancePage;
