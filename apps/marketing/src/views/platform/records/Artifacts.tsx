"use client";

import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';

const ArtifactsPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="min-h-screen px-4 py-40">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              <span className="text-5xl md:text-6xl" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Artifacts</span><br />
              <span className="text-gray-400">AI-Generated Deliverables</span>
            </h1>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500">
              Access AI-generated reports, analyses, and deliverables in one place. Every artifact is versioned, searchable, and ready for review or export.
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default ArtifactsPage;
