"use client";

import React from 'react';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { TalkToSalesButtonCompact } from '@/components/ui/talk-to-sales-button';
import { SEO } from '@/components/SEO';
import { getPageSEO } from '@/config/seoConfig';

export const Pricing: React.FC = () => {
  const pricingSEO = getPageSEO('pricing');

  return (
    <div className="bg-white flex flex-col min-h-screen">
      <SEO {...pricingSEO} />
      <LandingHeader />

      {/* Hero Section */}
      <div className="px-4 md:px-6 min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              Pricing built<br />
              <span className="text-gray-400">around your needs</span>
            </h1>
            <p 
              className="mt-8 text-2xl md:text-3xl font-normal tracking-tighter leading-snug max-w-2xl"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Every organization is different. We work with you to build a plan that matches your scale, workflows, and goals.
            </p>

            <div className="mt-12">
              <TalkToSalesButtonCompact href="/contact/sales" />
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};
