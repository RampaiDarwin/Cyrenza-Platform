"use client";

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';
import { TalkToSalesButtonCompact } from '@/components/ui/talk-to-sales-button';
import { SEO } from '@/components/SEO';
import { getPageSEO } from '@/config/seoConfig';

// Stacked card — mirrors the Solutions / landing card anatomy (used here in a 2-up grid)
const StackedCard = ({ title, highlight, children }: { title: string; highlight: string; children: React.ReactNode }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"],
  });

  const scale = useTransform(scrollYProgress, [0, 0.3, 0.5, 0.7, 1], [0.92, 1, 1, 1, 0.92]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.5, 0.8, 1], [0.4, 1, 1, 1, 0.4]);
  const y = useTransform(scrollYProgress, [0, 0.3, 0.5, 0.7, 1], [40, 0, 0, 0, -40]);

  return (
    <motion.div ref={cardRef} style={{ opacity, scale, y }} className="w-full h-full">
      <div className="h-full min-h-[28rem] md:min-h-[32rem] lg:min-h-[38rem] bg-[#F5F5F5] p-6 md:p-8 lg:p-12 flex flex-col justify-between">
        <div>
          <h3 className="text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
            {title}
          </h3>
          <div className="mt-6 space-y-4 text-lg font-normal tracking-[-0.07em] text-gray-500 max-w-3xl leading-relaxed">
            {children}
          </div>
        </div>
        <p
          className="mt-10 text-xl md:text-2xl font-normal tracking-[-0.07em] text-black leading-snug max-w-2xl"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          {highlight}
        </p>
      </div>
    </motion.div>
  );
};

export const Pricing: React.FC = () => {
  const pricingSEO = getPageSEO('pricing');

  return (
    <div className="bg-white flex flex-col">
      <SEO {...pricingSEO} />
      <LandingHeader />

      {/* Hero Section */}
      <div className="flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              Priced for<br />
              <span className="text-gray-400">a workforce.</span>
            </h1>
            <p
              className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Cyrenza is priced per seat for commercial real estate teams, with pilot pricing on request. Every quote is built around your team and your deal flow, so the price reflects the work you actually do.
            </p>

            <div className="mt-12">
              <TalkToSalesButtonCompact href="/contact/sales" />
            </div>
          </div>
          <div className="border-t border-gray-100 mt-10"></div>
        </div>
      </div>

      {/* How pricing works + Pilots — side-by-side cards (together = one stacked card) */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-1 items-stretch">
            <StackedCard title="How pricing works" highlight="Priced to your firm, not a public wall.">
              <p>
                Pricing has two parts. A seat for every member of your team who uses the platform, and the scope of deal workflows those seats run — from abstraction and underwriting through memos and monitoring. Annual agreements carry a discount.
              </p>
              <p>
                Because the platform is priced around your firm&rsquo;s shape, there is no public price wall and no self-serve checkout. A short conversation produces a quote that fits.
              </p>
            </StackedCard>

            <StackedCard title="Pilots" highlight="Scale on evidence, not a leap of faith.">
              <p>
                Most firms begin with a structured pilot rather than a full rollout. A Cyrenza pilot runs for ninety days, with success criteria agreed up front, so the decision to scale is made on evidence rather than a leap of faith.
              </p>
            </StackedCard>
          </div>
        </div>
      </section>

      <CTASection
        title="Get a quote built around your firm."
        description="Tell us your desk — investment team, REIT or asset manager, or lender — and the size of your team, and we will build a quote that reflects the work you actually do."
        industry="Commercial Real Estate"
      />
      <Footer />
    </div>
  );
};
