import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { IndustryAgentsSection } from '@/components/solutions/IndustryAgentsSection';
import { CTASection } from '@/components/landing/CTASection';

const RealEstatePage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="px-4 py-40">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              Knowledge Work<br />
              <span className="text-gray-400">for Real Estate</span>
            </h1>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500">
              AI Knowledge Workers that handle property management, leasing, and valuations so agents can focus on deals.
            </p>
          </div>
        </div>
      </div>

      <IndustryAgentsSection 
        industry="Residential Real Estate" 
        title="Your Residential Real Estate Team"
        subtitle="10 Specialized AI Knowledge Workers"
      />

      <CTASection 
        title="Ready to close more deals faster?"
        description="Deploy AI Knowledge Workers to handle property research, market analysis, buyer qualification, transaction documentation, and mortgage support — so your agents can focus on building relationships."
        industry="Residential Real Estate"
      />

      <Footer />
    </div>
  );
};

export default RealEstatePage;
