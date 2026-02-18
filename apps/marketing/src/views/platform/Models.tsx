"use client";

import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

const ModelsPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="min-h-screen px-4 py-40">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              Model Support<br />
              <span className="text-gray-400">Multi-Model Architecture</span>
            </h1>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500">
              Cyrenza operates across multiple leading AI models. The platform handles model selection automatically, matching each task to the most capable model.
            </p>
          </div>
        </div>
      </div>

      <CTASection 
        title="Multi-model, by design"
        description="Cyrenza Knowledge Workers operate across leading AI models — automatically selecting the right one for every task."
      />

      <Footer />
    </div>
  );
};

export default ModelsPage;
