import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { IndustryAgentsSection } from '@/components/solutions/IndustryAgentsSection';
import { CTASection } from '@/components/landing/CTASection';

const LegalPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="px-4 py-40">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              Knowledge Work<br />
              <span className="text-gray-400">for Legal</span>
            </h1>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500">
              AI Knowledge Workers that handle research, contracts, and compliance so lawyers can focus on counsel.
            </p>
          </div>
        </div>
      </div>

      <IndustryAgentsSection 
        industry="Legal" 
        title="Your Legal Operations Team"
        subtitle="10 Specialized AI Knowledge Workers"
      />

      <CTASection 
        title="Ready to scale your legal practice?"
        description="Deploy AI Knowledge Workers to handle contract review, case law research, discovery, compliance documentation, and regulatory analysis — so your lawyers can focus on counsel and strategy."
        industry="Legal"
      />

      <Footer />
    </div>
  );
};

export default LegalPage;
