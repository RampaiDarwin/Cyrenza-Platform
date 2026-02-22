"use client";

import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

const SessionsPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="px-4 md:px-6 min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                Sessions<br />
                <span className="text-gray-400">Collaborate with AI Knowledge Workers</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Start focused work sessions with AI Knowledge Workers to get tasks done faster. Ask questions, assign work, and collaborate in real-time.
              </p>
            </div>
          </div>
        </div>
      </div>

      <CTASection 
        title="Ready to start collaborating?"
        description="Put AI Knowledge Workers to work on your tasks. Start automating workflows, generating insights, and scaling your team's capacity today."
      />

      <Footer />
    </div>
  );
};

export default SessionsPage;
