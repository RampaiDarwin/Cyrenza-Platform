"use client";

import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

const GuidesPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                Guides<br />
                <span className="text-gray-400">Putting the workforce to work.</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Guides are the how-to shelf of the resources hub. They walk a firm through the practical steps of adopting an AI workforce, from scoping a first pilot to rolling the platform out across a team.
              </p>
            </div>
          </div>
        </div>
      </div>

      <CTASection />
      <Footer />
    </div>
  );
};

export default GuidesPage;
