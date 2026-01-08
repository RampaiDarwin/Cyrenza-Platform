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
    offset: ["start end", "start start"]
  });

  const scale = useTransform(scrollYProgress, [0, 1], [0.95, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.5, 1, 1]);
  const x = useTransform(scrollYProgress, [0, 1], [100, 0]);

  return (
    <div 
      ref={cardRef}
      className="sticky top-24"
      style={{ 
        zIndex: index + 1,
        marginRight: `${(totalCards - index - 1) * 24}px`,
        paddingBottom: `${(totalCards - index - 1) * 8}px`
      }}
    >
      <motion.div
        style={{ scale, opacity, x }}
        className="bg-[#F5F5F5] p-8 md:p-10 min-h-[280px] flex flex-col justify-between shadow-sm"
      >
        <div>
          <span className="text-xs font-normal tracking-tighter text-gray-400">{number}</span>
          <h3 
            className="mt-4 text-2xl md:text-3xl font-normal tracking-tighter text-black leading-tight"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            {title}
          </h3>
          <p className="mt-4 text-base font-normal tracking-tighter text-gray-500">
            {description}
          </p>
        </div>
      </motion.div>
    </div>
  );
};

const RealEstatePage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      {/* Hero Section */}
      <div className="px-4 py-40 pb-56">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <p className="text-xs font-normal tracking-tighter text-gray-400 uppercase mb-3">
              Real Estate
            </p>
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              AI Knowledge Workers<br />
              <span className="text-gray-400">for real estate workflows</span>
            </h1>
            <p 
              className="mt-8 text-2xl md:text-3xl font-normal tracking-tighter leading-snug max-w-2xl"
              style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#ea580c' }}
            >
              Built for structured analysis across large documentation sets and coordination of finance, legal, and operational inputs.
            </p>
          </div>
        </div>
      </div>

      {/* Real Estate Workflows Supported Section */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-[85rem] mx-auto px-4">
          <div className="mb-12">
            <p className="text-xs font-normal tracking-tighter text-gray-400 uppercase mb-3">
              Workflows
            </p>
            <h2 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              Real Estate Workflows<br />
              <span className="text-gray-400">Supported</span>
            </h2>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500 max-w-3xl">
              Real estate workflows involve evaluation, comparison, and documentation across assets, markets, and transactions. Knowledge Workers assist with consistency, organization, and structured reasoning.
            </p>
          </div>

          {/* Unified Workflow Card */}
          <div className="bg-[#F5F5F5] p-8 md:p-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0">
              {[
                "Property and portfolio analysis",
                "Market research and comparatives",
                "Valuation support and scenarios",
                "Due diligence documentation",
                "Lease and contract analysis",
                "Investment committee preparation",
                "Asset and portfolio reporting",
                "Transaction and acquisition support"
              ].map((workflow, index, arr) => (
                <div 
                  key={index}
                  className={`py-4 px-6 ${index < arr.length - 4 ? 'border-b border-gray-300 lg:border-b-0' : ''} ${index % 4 !== 3 ? 'lg:border-r lg:border-gray-300' : ''} ${index < 4 ? 'lg:border-b lg:border-gray-300' : ''}`}
                >
                  <p className="text-base font-normal tracking-tighter text-black leading-snug">
                    {workflow}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <p 
            className="mt-12 text-xl font-normal tracking-tighter text-gray-500 max-w-2xl"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Knowledge Workers assist without replacing professional judgment, approvals, or investment decision authority.
          </p>
        </div>
      </section>

      {/* Knowledge Workers in Real Estate Contexts Section */}
      <section className="w-full py-24 bg-[#F5F5F5]">
        <div className="max-w-[85rem] mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            {/* Left - Text Content */}
            <div>
              <p className="text-xs font-normal tracking-tighter text-gray-400 uppercase mb-3">
                Functional Roles
              </p>
              <h2 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
                Knowledge Workers<br />
                <span className="text-gray-400">in Real Estate Contexts</span>
              </h2>
              <p className="mt-6 text-base font-normal tracking-tighter text-gray-500 max-w-xl">
                Structured around functional roles reflecting core activities across investment, analysis, and asset management. Each role supports repeatable evaluation processes.
              </p>
              <p 
                className="mt-8 text-xl font-normal tracking-tighter text-black leading-snug max-w-xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Preserving review, governance, and accountability while enabling scale.
              </p>
            </div>

            {/* Right - Image Card */}
            <div className="bg-white overflow-hidden">
              <img 
                src="/images/RealEstate.jpeg" 
                alt="Real Estate" 
                className="w-full h-full object-cover min-h-[400px] brightness-95 contrast-105"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Applied Use Across Real Estate Functions Section */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-[85rem] mx-auto px-4">
          <div className="mb-12">
            <p className="text-xs font-normal tracking-tighter text-gray-400 uppercase mb-3">
              Functions
            </p>
            <h2 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              Applied Use Across<br />
              <span className="text-gray-400">Real Estate Functions</span>
            </h2>
          </div>

          {/* Stacked Function Cards */}
          <div className="max-w-4xl">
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

      {/* Governance and Oversight Section */}
      <section className="w-full py-24 bg-[#F5F5F5]">
        <div className="max-w-[85rem] mx-auto px-4">
          <div className="max-w-3xl">
            <p className="text-xs font-normal tracking-tighter text-gray-400 uppercase mb-3">
              Governance
            </p>
            <h2 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              Governance<br />
              <span className="text-gray-400">and Oversight</span>
            </h2>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500">
              Real estate workflows involve multiple stakeholders and approval layers. All Knowledge Worker outputs are reviewable, editable, and attributable with human-in-the-loop oversight.
            </p>
            <p 
              className="mt-8 text-2xl md:text-3xl font-normal tracking-tighter text-black leading-snug"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Teams retain full control over interpretation, approvals, and final investment decisions.
            </p>
          </div>
        </div>
      </section>

      {/* Integration Section */}
      <section className="w-full py-24 bg-white border-b border-gray-200">
        <div className="max-w-[85rem] mx-auto px-4">
          <div className="max-w-3xl">
            <p className="text-xs font-normal tracking-tighter text-gray-400 uppercase mb-3">
              Integration
            </p>
            <h2 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              Integration With<br />
              <span className="text-gray-400">Real Estate Systems</span>
            </h2>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500">
              Integrates with existing real estate systems, data sources, and document repositories through secure interfaces. Knowledge Workers operate within established investment and asset management environments.
            </p>
            <p 
              className="mt-8 text-2xl md:text-3xl font-normal tracking-tighter text-black leading-snug"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Complements existing tools rather than replacing them.
            </p>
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
      />

      <Footer />
    </div>
  );
};

export default RealEstatePage;
