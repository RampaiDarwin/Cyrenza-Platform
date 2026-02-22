"use client";

import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

const EncyclopediaPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="px-4 md:px-6 min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                Encyclopedia<br />
                <span className="text-gray-400">Your Knowledge Base</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Build a living knowledge base that grows with your organization. Centralize institutional knowledge and make it accessible to your entire team and AI Knowledge Workers.
              </p>
            </div>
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
