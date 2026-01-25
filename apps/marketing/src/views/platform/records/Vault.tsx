"use client";

import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

const VaultPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="min-h-screen px-4 py-40">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              <span className="text-5xl md:text-6xl" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Vault</span><br />
              <span className="text-gray-400">Secure Document Storage</span>
            </h1>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500">
              Securely store and organize all your documents with AI-powered search. Your data stays protected while remaining instantly accessible to your AI Knowledge Workers.
            </p>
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
