import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { IndustryAgentsSection } from '@/components/solutions/IndustryAgentsSection';
import { CTASection } from '@/components/landing/CTASection';

const ConsultingPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="px-4 py-40">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              Knowledge Work<br />
              <span className="text-gray-400">for Consulting</span>
            </h1>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500">
              AI Knowledge Workers that accelerate research, strategy, and deliverables so consultants can focus on clients.
            </p>
          </div>
        </div>
      </div>

      <IndustryAgentsSection 
        industry="Consulting" 
        title="Your Consulting Advisory Team"
        subtitle="10 Specialized AI Knowledge Workers"
      />

      <CTASection 
        title="Ready to accelerate your consulting practice?"
        description="Deploy AI Knowledge Workers to handle market research, competitor analysis, strategy development, and client deliverables — so your consultants can focus on high-value advisory work."
        industry="Consulting"
      />

      <Footer />
    </div>
  );
};

export default ConsultingPage;
