"use client";

import React from 'react';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

export default function NotFound() {
  React.useEffect(() => {
    document.title = '404 - Page Not Found | Cyrenza';
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <LandingHeader />

      <main className="flex-1">
        <div className="flex items-start py-40">
          <div className="mx-auto w-full max-w-[76rem] px-4 md:px-6">
            <div className="max-w-3xl">
              <h1 className="text-5xl font-normal leading-tight tracking-[-0.025em] text-black md:text-7xl">
                Page not found
              </h1>
              <p
                className="mt-8 max-w-2xl text-2xl font-normal leading-snug tracking-[-0.025em] text-black md:text-3xl"
                style={{ fontFamily: "var(--font-editorial)" }}
              >
                The page you’re looking for doesn’t exist or has been moved.
              </p>
            </div>
          </div>
        </div>
      </main>

      <CTASection
        title="Work with Cyrenza"
        description="Initial access is for principal CRE investors with active acquisition teams and eligible transactions."
        industry="General"
        ctaHref="/contact-sales"
        ctaLabel="Request access"
      />

      <Footer />
    </div>
  );
}
