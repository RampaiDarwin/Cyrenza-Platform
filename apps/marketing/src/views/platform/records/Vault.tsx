"use client";

import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

const VaultPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="px-4 md:px-6 min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                Vault<br />
                <span className="text-gray-400">Secure Document Storage</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Securely store and organize all your documents with AI-powered search. Your data stays protected while remaining instantly accessible to your AI Knowledge Workers.
              </p>
            </div>
          </div>
        </div>
      </div>

      <CTASection 
        title="Ready to secure your documents?"
        description="Store and organize documents with AI-powered search. Keep your data protected while making it instantly accessible to your AI Knowledge Workers."
      />

      <Footer />
    </div>
  );
};

export default VaultPage;
