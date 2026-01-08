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

const CommercialRealEstatePage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      {/* Hero Section */}
      <div className="px-4 py-40 pb-56">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <p className="text-xs font-normal tracking-tighter text-gray-400 uppercase mb-3">
              Commercial Real Estate
            </p>
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              AI Knowledge Workers<br />
              <span className="text-gray-400">for commercial real estate workflows</span>
            </h1>
            <p 
              className="mt-8 text-2xl md:text-3xl font-normal tracking-tighter leading-snug max-w-2xl"
              style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#dc2626' }}
            >
              Built for structured analysis across financial and legal documentation with multi-stakeholder coordination.
            </p>
          </div>
        </div>
      </div>

      {/* CRE Workflows Supported Section */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-[85rem] mx-auto px-4">
          <div className="mb-12">
            <p className="text-xs font-normal tracking-tighter text-gray-400 uppercase mb-3">
              Workflows
            </p>
            <h2 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              CRE Workflows<br />
              <span className="text-gray-400">Supported</span>
            </h2>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500 max-w-3xl">
              CRE work involves iterative evaluation across assets, markets, and financial structures. Knowledge Workers assist with organization, consistency, and structured reasoning.
            </p>
          </div>

          {/* Unified Workflow Card */}
          <div className="bg-[#F5F5F5] p-8 md:p-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0">
              {[
                "Acquisition and disposition analysis",
                "Market and submarket research",
                "Financial and valuation modeling",
                "Lease abstraction and review",
                "Due diligence documentation",
                "Investment memo preparation",
                "Asset and portfolio reporting",
                "Committee and approval packages"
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
            Knowledge Workers assist without replacing investment judgment, approvals, or fiduciary responsibility.
          </p>
        </div>
      </section>

      {/* Knowledge Workers in CRE Contexts Section */}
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
                <span className="text-gray-400">in CRE Contexts</span>
              </h2>
              <p className="mt-6 text-base font-normal tracking-tighter text-gray-500 max-w-xl">
                Organized around functional roles reflecting how CRE work is structured across investment, leasing, and asset management teams.
              </p>
              <p 
                className="mt-8 text-xl font-normal tracking-tighter text-black leading-snug max-w-xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Supporting repeatable evaluation and documentation while preserving oversight and accountability.
              </p>
            </div>

            {/* Right - Image Card */}
            <div className="bg-white overflow-hidden">
              <img 
                src="/images/CommercialRealEstate.jpeg" 
                alt="Commercial Real Estate" 
                className="w-full h-full object-cover min-h-[400px] brightness-95 contrast-105"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Applied Use Across CRE Functions Section */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-[85rem] mx-auto px-4">
          <div className="mb-12">
            <p className="text-xs font-normal tracking-tighter text-gray-400 uppercase mb-3">
              Functions
            </p>
            <h2 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              Applied Use Across<br />
              <span className="text-gray-400">CRE Functions</span>
            </h2>
          </div>

          {/* Stacked Function Cards */}
          <div className="max-w-4xl">
            <StackedCard
              number="01"
              title="Acquisitions and Dispositions"
              description="Organize market data, review financial and legal documentation, and support comparative analysis. Outputs structured for acquisitions teams and investment committees."
              index={0}
              totalCards={4}
            />
            <StackedCard
              number="02"
              title="Leasing and Asset Management"
              description="Support lease analysis, reporting, and asset-level documentation. Maintain consistent records and structured evaluations across portfolios."
              index={1}
              totalCards={4}
            />
            <StackedCard
              number="03"
              title="Due Diligence and Transactions"
              description="Review large document volumes, extract key information, and prepare structured materials for internal review during due diligence."
              index={2}
              totalCards={4}
            />
            <StackedCard
              number="04"
              title="Investment Committees and Governance"
              description="Prepare structured materials for committee review. Support synthesis, consistency checks, and documentation prior to approval processes."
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
              CRE workflows require coordination across investment, finance, legal, and asset management teams. All Knowledge Worker outputs are reviewable, attributable, and aligned with governance requirements.
            </p>
            <p 
              className="mt-8 text-2xl md:text-3xl font-normal tracking-tighter text-black leading-snug"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Final interpretations, approvals, and investment decisions remain with the organization at all times.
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
              <span className="text-gray-400">CRE Systems</span>
            </h2>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500">
              Integrates with existing CRE systems, document repositories, and data sources through secure interfaces. Knowledge Workers operate within established environments without parallel systems.
            </p>
            <p 
              className="mt-8 text-2xl md:text-3xl font-normal tracking-tighter text-black leading-snug"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Designed to complement existing CRE tools, not replace them.
            </p>
          </div>
        </div>
      </section>

      <IndustryAgentsSection 
        industry="Commercial Real Estate" 
        title="Your Commercial Real Estate Team"
        subtitle="10 Specialized AI Knowledge Workers"
      />

      <CTASection 
        title="Ready to maximize your portfolio performance?"
        description="Deploy AI Knowledge Workers to handle lease abstraction, asset analysis, CRE underwriting, capital markets research, and portfolio management — so your team can focus on acquisitions and growth."
        industry="Commercial Real Estate"
      />

      <Footer />
    </div>
  );
};

export default CommercialRealEstatePage;
