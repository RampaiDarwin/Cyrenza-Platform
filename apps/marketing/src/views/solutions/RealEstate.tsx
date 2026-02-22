"use client";

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { IndustryAgentsSection } from '@/components/solutions/IndustryAgentsSection';
import { CTASection } from '@/components/landing/CTASection';

// Stacked card component - horizontal stacking right to left
interface StackedCardProps {
  number: string;
  title: string;
  description: string;
  index: number;
  totalCards: number;
}

const StackedCard = ({ number, title, description, index, totalCards }: StackedCardProps) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"]
  });

  const scale = useTransform(scrollYProgress, [0, 0.3, 0.5, 0.7, 1], [0.92, 1, 1, 1, 0.92]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.5, 0.8, 1], [0.4, 1, 1, 1, 0.4]);
  const y = useTransform(scrollYProgress, [0, 0.3, 0.5, 0.7, 1], [40, 0, 0, 0, -40]);

  return (
    <motion.div 
      ref={cardRef}
      style={{ opacity, scale, y }}
      className="w-full py-4"
    >
      <div className="min-h-[24rem] md:min-h-[28rem] bg-[#F5F5F5] p-6 md:p-8 lg:p-12 flex flex-col justify-between">
        <div>
          <h3 
            className="mt-4 text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            {title}
          </h3>
          <p className="mt-4 text-base font-normal tracking-[-0.07em] text-gray-500 max-w-3xl leading-relaxed">
            {description}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

const RealEstatePage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      {/* Hero Section */}
      <div className="px-4 md:px-6 min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                AI Knowledge Workers<br />
                <span className="text-gray-400">for Real Estate Workflows</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#ea580c' }}
              >
                From investment evaluation and property analysis to market research and transaction coordination — AI that works across every stage of the deal.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Applied Use Across Real Estate Functions Section */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              Applied Use Across<br />
              <span className="text-gray-400">Real Estate Functions</span>
            </h2>
          </div>

          {/* Stacked Function Cards */}
          <div>
            <StackedCard
              number="01"
              title="Investment and Acquisition"
              description="Organize market data, review documentation, and support comparative analysis across properties. Outputs structured for investment and acquisition teams."
              index={0}
              totalCards={4}
            />
            <StackedCard
              number="02"
              title="Due Diligence and Documentation"
              description="Review and organize legal, financial, and operational documents. Identify key information and maintain consistency across materials."
              index={1}
              totalCards={4}
            />
            <StackedCard
              number="03"
              title="Asset and Portfolio Management"
              description="Support reporting, performance reviews, and structured analysis across portfolios. Assist with documentation and evaluation workflows."
              index={2}
              totalCards={4}
            />
            <StackedCard
              number="04"
              title="Transaction and Committee Prep"
              description="Prepare structured materials for internal review and investment committees. Support synthesis and documentation prior to decision-making."
              index={3}
              totalCards={4}
            />
          </div>
        </div>
      </section>

      {/* Governance & Integration Section - Combined */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
            {/* Governance */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-16">
              <h2 className="w-fit text-3xl md:text-4xl font-normal tracking-[-0.07em] text-black leading-tight">
                Governance<br />
                <span className="text-gray-400">and Oversight</span>
              </h2>
              <p 
                className="mt-6 w-fit text-xl md:text-2xl font-normal tracking-[-0.07em] text-black leading-snug"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Teams retain full control over interpretation, approvals, and final investment decisions.
              </p>
            </div>
            {/* Integration */}
            <div>
              <h2 className="w-fit text-3xl md:text-4xl font-normal tracking-[-0.07em] text-black leading-tight">
                Integration With<br />
                <span className="text-gray-400">Real Estate Systems</span>
              </h2>
              <p 
                className="mt-6 w-fit text-xl md:text-2xl font-normal tracking-[-0.07em] text-black leading-snug"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Complements existing tools rather than replacing them.
              </p>
            </div>
          </div>
        </div>
      </section>

      <IndustryAgentsSection 
        industry="Residential Real Estate" 
        title="Your Residential Real Estate Team"
        subtitle="10 Specialized AI Knowledge Workers"
      />

      <CTASection 
        title="Ready to close more deals faster?"
        description="Deploy AI Knowledge Workers to handle property research, market analysis, buyer qualification, transaction documentation, and mortgage support — so your agents can focus on building relationships."
        industry="Residential Real Estate"
        seamlessTop
      />

      <Footer />
    </div>
  );
};

export default RealEstatePage;
