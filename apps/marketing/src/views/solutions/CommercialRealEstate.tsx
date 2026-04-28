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

const CommercialRealEstatePage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      {/* Hero Section */}
      <div className="px-4 md:px-6 min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                AI that underwrites the waterfall,<br />
                <span className="text-gray-400">not just the NOI</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#dc2626' }}
              >
                10 Knowledge Workers engineered for institutional commercial real estate — from USPAP-compliant valuations to CMBS structuring and lease abstraction by property type. They understand cap rates, promote structures, and co-tenancy clauses because that&apos;s what they were built to analyze.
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
              title="Lease Review & Abstraction"
              description="Institutional-grade lease abstraction at 99%+ accuracy, adapted for office, retail, and industrial property types. Output includes WALT/WALE calculations, rent roll reconstruction, concession tracking, and critical date calendars."
              index={0}
              totalCards={5}
            />
            <StackedCard
              number="02"
              title="CRE Underwriting & Financial Analysis"
              description="Multi-year pro forma modeling with revenue, expense, and CapEx scheduling. Waterfall distribution modeling with promote/catch-up/clawback structures and GP/LP allocation. Debt sizing via LTV, DSCR, and debt yield constraints."
              index={1}
              totalCards={5}
            />
            <StackedCard
              number="03"
              title="CRE Valuation — Three-Approach USPAP Compliant"
              description="Three-approach USPAP valuation: income (direct cap and DCF), sales comparison with adjustment grids, and cost approach. Specialized support for portfolio premiums, going concern valuations, partial interest discounts, and fund mark-to-market."
              index={2}
              totalCards={5}
            />
            <StackedCard
              number="04"
              title="Capital Markets & Debt Advisory"
              description="CMBS, agency lending, mezzanine, and preferred equity structuring with intercreditor analysis. Balance sheet lending comparison across banks, life companies, and debt funds. Rate lock, defeasance, and prepayment modeling."
              index={3}
              totalCards={5}
            />
            <StackedCard
              number="05"
              title="Investment Memoranda & IC Preparation"
              description="Institutional-grade IC memoranda for PE funds, REITs, pension funds, and family offices. Investment thesis with market analysis, asset-level underwriting, and return projections. Exit strategy analysis with hold period scenarios."
              index={4}
              totalCards={5}
            />
          </div>
        </div>
      </section>

      {/* How the CRE Agents Are Built Differently */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              How the CRE Agents<br />
              <span className="text-gray-400">Are Built Differently</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
            {/* Property-Type Aware Retrieval */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Property-Type Aware<br />
                <span className="text-gray-400">Retrieval</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                The CRE RAG profile runs at 0.78 similarity threshold with 680-token chunks and 1.38× domain boost — tighter than general business retrieval because commercial real estate documents are dense with defined terms. The system understands that &ldquo;NNN&rdquo; means triple-net lease, that &ldquo;TI&rdquo; means tenant improvement, and that &ldquo;LOI&rdquo; means letter of intent. Source preferences weight appraisals, offering memoranda, rent rolls, and loan documents above general business content.
              </p>
            </div>
            {/* CRE Taxonomies */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                CRE Taxonomies<br />
                <span className="text-gray-400">as Classification Systems</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Classification via NCREIF, NAREIT, NAICS-531, and BOMA measurement standards. Asset classes include Office (A/B/C), Retail (anchored/unanchored/NNN/power center), Industrial (bulk warehouse/last-mile/flex/cold storage), Multifamily (garden/mid-rise/high-rise), Hospitality (full-service/limited-service/extended-stay), and specialty (data center/life science/self-storage). Lease type classification covers NNN, Modified Gross, Full-Service Gross, Percentage, Ground, and Sale-Leaseback.
              </p>
            </div>
            {/* Guardrails */}
            <div>
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Guardrails Built<br />
                <span className="text-gray-400">for Institutional CRE</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Deal confidentiality is absolute — no cross-deal information leakage. The agents will never use the phrase &ldquo;guaranteed return&rdquo; or any language that could constitute an investment recommendation. USPAP compliance enforced for all valuation outputs. Environmental assessments reference Phase I ESA/CERCLA requirements without rendering environmental opinions. Audit retention is 10 years — matching institutional fund lifecycle requirements. All projections include explicit assumption documentation.
              </p>
            </div>
          </div>
        </div>
      </section>


      <IndustryAgentsSection 
        industry="Commercial Real Estate" 
        title="Your CRE Team"
        subtitle="10 Specialized Knowledge Workers"
      />

      <CTASection 
        title="CRE intelligence built for institutional rigor"
        description="From waterfall modeling to USPAP-compliant valuations, Cyrenza's CRE agents analyze deals the way your acquisitions team does — with the pro formas, sensitivity tables, and IC memoranda that institutional investors expect."
        industry="Commercial Real Estate"
        seamlessTop
      />

      <Footer />
    </div>
  );
};

export default CommercialRealEstatePage;
