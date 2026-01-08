"use client";

import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';

const SourcesPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="min-h-screen px-4 py-40">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              <span className="text-5xl md:text-6xl" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Sources</span><br />
              <span className="text-gray-400">Connected Data</span>
            </h1>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500">
              Connect and manage data sources for AI Workers to reference. Bring in data from databases, APIs, file systems, and third-party services.
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default SourcesPage;
