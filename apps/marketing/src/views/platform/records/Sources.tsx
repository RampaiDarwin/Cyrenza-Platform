"use client";

import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

const SourcesPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="px-4 md:px-6 min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                Sources<br />
                <span className="text-gray-400">Connected Data</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Connect and manage data sources for AI Workers to reference. Bring in data from databases, APIs, file systems, and third-party services.
              </p>
            </div>
          </div>
        </div>
      </div>

      <CTASection 
        title="Ready to connect your data?"
        description="Bring in data from databases, APIs, file systems, and third-party services. Give your AI Knowledge Workers access to the information they need."
      />

      <Footer />
    </div>
  );
};

export default SourcesPage;
