"use client";

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { IndustryAgentsSection } from '@/components/solutions/IndustryAgentsSection';
import { CTASection } from '@/components/landing/CTASection';

// Stacked card component
interface StackedCardProps {
  title: string;
  description: string;
  highlight: string;
}

const StackedCard = ({ title, description, highlight }: StackedCardProps) => {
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
      <div className="min-h-[28rem] md:min-h-[32rem] lg:min-h-[38rem] bg-[#F5F5F5] p-6 md:p-8 lg:p-12 flex flex-col justify-between">
        <div>
          <h3 className="text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
            {title}
          </h3>
          <p className="mt-6 text-lg font-normal tracking-[-0.07em] text-gray-500 max-w-3xl leading-relaxed">
            {description}
          </p>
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

const FinancePage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      {/* Hero Section */}
      <div className="min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                AI that builds DCFs,<br />
                <span className="text-gray-400">not summaries</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#059669' }}
              >
                30 Knowledge Workers engineered for institutional-grade financial analysis. From WACC calculations to QofE bridges, they produce work product your investment committee has actually seen before.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* What These Agents Actually Do */}
      <section id="workflows" className="w-full py-24 bg-white">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              What These Agents<br />
              <span className="text-gray-400">Actually Do</span>
            </h2>
          </div>

          <div>
            <StackedCard
              title="Valuation & Deal Analysis"
              description="Full DCF, comp analysis, precedent transactions, and LBO modeling with detailed revenue builds, margin projections, and terminal value calculations. Every model includes sensitivity tables, return analysis, and adjustment documentation."
              highlight="The model, built the way your analysts build it."
            />
            <StackedCard
              title="Due Diligence & Transaction Support"
              description="Quality of Earnings analysis with full EBITDA bridge construction, pro forma normalization, and accounting policy review. Systematic data room parsing, earnout probability modeling, and ASC 805 fair value treatment."
              highlight="Every number in the data room, reconciled."
            />
            <StackedCard
              title="Credit & Risk Assessment"
              description="Internal credit ratings mapped to probability-of-default ranges across business, financial, and structural risk. Covenant structuring, cash flow waterfall analysis, and debt service coverage modeling."
              highlight="Rated, stressed, and structured for the downside."
            />
            <StackedCard
              title="FP&A & Forecasting"
              description="Variance decomposition by volume, price, mix, and timing with root cause analysis. Driver-based budgeting, rolling 12–18 month forecasts, and flash reports within days of period close."
              highlight="Every variance traced to its driver."
            />
            <StackedCard
              title="Portfolio Intelligence"
              description="Brinson performance attribution and factor-based return decomposition across market, size, value, momentum, and quality. Multi-methodology VaR with stress testing against historical and hypothetical scenarios."
              highlight="Returns decomposed to the source."
            />
          </div>
        </div>
      </section>

      {/* How the Finance Agents Are Built Differently */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              How the Finance Agents<br />
              <span className="text-gray-400">Are Built Differently</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
            {/* Domain-Tuned Retrieval */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Domain-Tuned<br />
                <span className="text-gray-400">Retrieval</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                SEC filings are weighted as binding authority (confidence floor 0.95). Equity research reports are treated as persuasive, not definitive (confidence floor 0.60, corroboration required). Financial statement data older than 5 years is deprioritized. The system understands that DCF means discounted cash flow, and that NPV, IRR, and WACC are related but distinct concepts.
              </p>
            </div>
            {/* Industry-Standard Taxonomies */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Industry-Standard<br />
                <span className="text-gray-400">Taxonomies</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Organized around real classification systems: GICS sectors, SEC filing types (10-K, 10-Q, 8-K, DEF 14A, S-1, 13F), NAICS codes, and financial industry groups — Investment Banking, Asset Management, Private Equity, Venture Capital, Hedge Funds, Commercial Banking, FP&A, Treasury.
              </p>
            </div>
            {/* Guardrails */}
            <div>
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Guardrails Built<br />
                <span className="text-gray-400">for Finance</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                These agents cannot execute trades, modify financial statements, approve transactions, or delete audit logs. Human review required above $50,000. Multiple valuation methods mandatory before any conclusion. If MNPI is detected, the system immediately escalates to compliance. All analyses carry a 7-year audit retention.
              </p>
            </div>
          </div>
        </div>
      </section>


      <IndustryAgentsSection 
        industry="Finance" 
        title="Your Finance Team"
        subtitle="30 Specialized Knowledge Workers"
      />

      <CTASection
        title="See a Finance demo on data shaped like yours."
        description="The work comes back tied to its source data, with the reasoning attached, in the structure a banker or analyst at your firm would actually use. Your team's job is the judgment call. The model is already built."
        industry="Finance"
        seamlessTop
      />

      <Footer />
    </div>
  );
};

export default FinancePage;
