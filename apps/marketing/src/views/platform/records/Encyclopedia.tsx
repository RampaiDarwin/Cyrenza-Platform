"use client";

import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

const EncyclopediaPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="min-h-screen px-4 py-40">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              Encyclopedia<br />
              <span className="text-gray-400">Your Knowledge Base</span>
            </h1>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500">
              Build a living knowledge base that grows with your organization. Centralize institutional knowledge and make it accessible to your entire team and AI Knowledge Workers.
            </p>
          </div>
        </div>
      </div>

      <CTASection 
        title="Ready to build your knowledge base?"
        description="Centralize institutional knowledge and make it accessible to your team and AI Knowledge Workers. Start building a living knowledge base today."
      />

      <Footer />
    </div>
  );
};

export default EncyclopediaPage;
