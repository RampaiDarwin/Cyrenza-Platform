"use client";

import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

const SessionsPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="min-h-screen px-4 py-40">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              <span className="text-5xl md:text-6xl" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Sessions</span><br />
              <span className="text-gray-400">Collaborate with AI Knowledge Workers</span>
            </h1>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500">
              Start focused work sessions with AI Knowledge Workers to get tasks done faster. Ask questions, assign work, and collaborate in real-time.
            </p>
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
