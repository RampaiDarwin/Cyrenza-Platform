"use client";

import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

const ArtifactsPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="px-4 md:px-6 min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                Artifacts<br />
                <span className="text-gray-400">AI-Generated Deliverables</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Access AI-generated reports, analyses, and deliverables in one place. Every artifact is versioned, searchable, and ready for review or export.
              </p>
            </div>
          </div>
        </div>
      </div>

      <CTASection 
        title="Ready to create AI-powered artifacts?"
        description="Generate reports, analyses, and deliverables with AI Knowledge Workers. Every output is versioned, searchable, and ready for your review."
      />

      <Footer />
    </div>
  );
};

export default ArtifactsPage;
