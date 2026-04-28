"use client";

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { IndustryAgentsSection } from '@/components/solutions/IndustryAgentsSection';
import { CTASection } from '@/components/landing/CTASection';

// Stacked card component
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
          <p className="mt-4 text-lg font-normal tracking-[-0.07em] text-gray-500 max-w-3xl leading-relaxed">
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
                AI that builds the CMA,<br />
                <span className="text-gray-400">not just the comp list</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#ea580c' }}
              >
                10 Knowledge Workers engineered for residential real estate &mdash; from adjustment-grid valuations to rental yield analysis and market cycle classification. They understand DOM, list-to-sale ratios, and months of inventory because that&apos;s how they were built to evaluate properties.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* What These Agents Actually Do */}
      <section id="workflows" className="w-full py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              What These Agents<br />
              <span className="text-gray-400">Actually Do</span>
            </h2>
          </div>

          <div>
            <StackedCard
              number="01"
              title="Property Research & Valuation"
              description="Comparative market analysis with structured adjustment grids for size, condition, age, upgrades, and location. Dollar and percentage adjustments documented per line item. Red flag identification for pricing anomalies, flood zones, unpermitted work, and title encumbrances."
              index={0}
              totalCards={5}
            />
            <StackedCard
              number="02"
              title="Housing Market Intelligence"
              description="Market cycle classification using months of inventory, list-to-sale ratio, and DOM trending at MSA, county, ZIP, and submarket levels. Supply/demand analysis tracking listings, permits, absorption rates, and seasonal patterns."
              index={1}
              totalCards={5}
            />
            <StackedCard
              number="03"
              title="Deal Evaluation & Investment Analysis"
              description="True total cost modeling at 110–115% of purchase price including closing, inspection, title insurance, and repair estimates. Affordability analysis using DTI ratios, PMI thresholds, and reserve requirements. Cash flow waterfall from Gross Scheduled Income through NOI to Before-Tax Cash Flow, with GRM, cash-on-cash, and cap rate benchmarks."
              index={2}
              totalCards={5}
            />
            <StackedCard
              number="04"
              title="Rental Yield & Portfolio Analysis"
              description="Market rent validation with adjustments for unit type, condition, and location. Expense ratio benchmarking and rent growth projections tied to wage growth, population trends, and supply pipeline. Portfolio-level analysis with equity tracking and 1031 exchange planning."
              index={3}
              totalCards={5}
            />
            <StackedCard
              number="05"
              title="Transaction Support & Documentation"
              description="Transaction timeline management from offer through closing with milestone tracking and contingency deadlines. Document preparation for purchase agreements, counteroffers, and disclosures. Post-closing support including tax monitoring and refinance timing analysis."
              index={4}
              totalCards={5}
            />
          </div>
        </div>
      </section>

      {/* How the Residential RE Agents Are Built Differently */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              How the Residential RE Agents<br />
              <span className="text-gray-400">Are Built Differently</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
            {/* Market-Aware Retrieval */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Market-Aware<br />
                <span className="text-gray-400">Retrieval</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                The residential RAG profile operates at 0.75 similarity with 620-token chunks and 1.32&times; domain boost. Recency weighting at 0.22 reflects the pace of residential markets &mdash; last month&apos;s comps matter more than last year&apos;s. The system understands that &ldquo;DOM&rdquo; means days on market, that &ldquo;contingent&rdquo; means under contract with conditions, and that &ldquo;pending&rdquo; means awaiting close. Source preferences weight MLS data, public records, and tax assessor information above general real estate commentary.
              </p>
            </div>
            {/* Residential Taxonomies */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Residential Taxonomies<br />
                <span className="text-gray-400">and Standards</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                The agents classify using RESO Data Dictionary (Real Estate Standards Organization) and MLS-RETS standards for property data interoperability. Property types: SFR, Condo, Townhouse, Multi-Family (2&ndash;4 units), Manufactured, and Vacant Land. Financing classifications: Conventional, FHA, VA, USDA, Jumbo, ARM, and Seller Financing. Regulatory awareness spans RESPA, TILA, Fair Housing Act, and state-specific disclosure requirements.
              </p>
            </div>
            {/* Fair Housing Guardrails */}
            <div>
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Fair Housing Guardrails<br />
                <span className="text-gray-400">&mdash; The Most Critical Constraint</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                This is the most important guardrail in the entire Cyrenza platform. The residential agents enforce Fair Housing Act compliance at every level. Language patterns are actively blocked for familial status, race, religion, national origin, disability, sex, and color. Steering, blockbusting, and redlining patterns are prohibited and detected. Every listing-related output includes Equal Housing Opportunity language. Statistical analyses are presented at aggregate market level only &mdash; never in ways that could enable discriminatory steering. Audit retention is 5 years. Violations trigger immediate escalation. This isn&apos;t a checkbox &mdash; it&apos;s architecturally enforced.
              </p>
            </div>
          </div>
        </div>
      </section>


      <IndustryAgentsSection 
        industry="Residential Real Estate" 
        title="Your Residential RE Team"
        subtitle="10 Specialized Knowledge Workers"
      />

      <CTASection 
        title="Residential intelligence that speaks your market's language"
        description="From adjustment-grid CMAs to rental yield analysis, Cyrenza's residential agents evaluate properties the way top-producing agents and investors do — with the comps, market data, and Fair Housing compliance your business requires."
        industry="Residential Real Estate"
        seamlessTop
      />

      <Footer />
    </div>
  );
};

export default RealEstatePage;
