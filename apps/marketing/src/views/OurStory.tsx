"use client";

import React from 'react';
import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';
import { SEO } from '@/components/SEO';
import { getPageSEO } from '@/config/seoConfig';
import { ArrowUpRight } from 'lucide-react';

export const OurStory: React.FC = () => {
  const storySEO = getPageSEO('story');

  return (
    <div className="bg-white flex flex-col">
      <SEO {...storySEO} />
      <LandingHeader />

      {/* ─── Hero ─── */}
      <div className="flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              Our Story
            </h1>
            <p
              className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Why we built Cyrenza, and the production layer beneath professional work that we set out to take on.
            </p>
          </div>
          <div className="border-t border-gray-100 mt-10"></div>
        </div>
      </div>

      {/* ─── Narrative Body ─── */}
      <div className="px-4 md:px-6 pt-16 pb-12">
        <div className="max-w-[85rem] mx-auto">
          <div className="max-w-3xl">
            <div className="space-y-12 md:space-y-16">

              <section>
                <h2
                  className="text-2xl font-medium tracking-[-0.07em] text-black mb-6"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  The story
                </h2>
                <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                  <p>
                    Cyrenza began with a frustration that anyone who has worked inside a professional firm will recognise. The experts spend a large share of their time not on expertise but on production. Building the model. Abstracting the lease. Pulling the comparables. Running the first-pass review. The judgment that clients pay for waits behind the production work that has to happen first.
                  </p>
                  <p>
                    The first wave of AI tools did not solve this. A chatbot answers a question. A copilot suggests an edit. Neither one does the work. We set out to build something that does, a workforce of specialists that takes on the production layer and hands the judgment back to the professionals.
                  </p>
                </div>
              </section>

              <section>
                <p className="text-lg font-normal tracking-[-0.07em] text-gray-400 italic leading-relaxed max-w-2xl">
                  Placeholder to fill with the real founder narrative. The two founders, how they met, the split between product and engineering on one side and go-to-market on the other, the decision to build vertical by vertical, and where the company is headed.
                </p>
              </section>
            </div>
          </div>

          <div className="border-t border-gray-100 mt-16 mb-12"></div>

          {/* ─── Back to About ─── */}
          <div className="mb-8">
            <Link
              to="/company/about"
              className="inline-flex items-center gap-2 text-sm font-normal tracking-[-0.07em] text-black hover:text-gray-600 transition-colors group"
            >
              Back to About
              <ArrowUpRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-black transition-colors" />
            </Link>
          </div>
        </div>
      </div>

      <CTASection
        title="Ready to put AI to work?"
        description="Deploy AI Knowledge Workers purpose-built for Finance, Legal, Real Estate, Marketing, Insurance, and Consulting, handling everything from financial analysis to contract review to market research, each engineered for the vertical it serves."
      />
      <Footer />
    </div>
  );
};
