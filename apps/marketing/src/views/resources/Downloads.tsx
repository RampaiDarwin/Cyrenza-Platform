"use client";

import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';

const DownloadsPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="min-h-screen px-4 py-40">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              Downloads<br />
              <span className="text-gray-400">Templates & Assets</span>
            </h1>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500">
              Get templates, checklists, and assets to accelerate your work. Ready-to-use resources for your AI-powered workflows.
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default DownloadsPage;
