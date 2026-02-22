"use client";

import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

const IntegrationsPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="px-4 md:px-6 min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                Integrations<br />
                <span className="text-gray-400">Your Tools, Connected</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Seamlessly connect Cyrenza with your existing tools and workflows. Integrate with Slack, Microsoft 365, Google Workspace, Salesforce, and hundreds more.
              </p>
            </div>
          </div>
        </div>
      </div>

      <CTASection 
        title="Ready to connect your tools?"
        description="Integrate Cyrenza with your existing workflows. Connect your favorite apps and let AI Knowledge Workers work across your entire tech stack."
      />

      <Footer />
    </div>
  );
};

export default IntegrationsPage;
