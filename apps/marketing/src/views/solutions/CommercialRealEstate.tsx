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

const CommercialRealEstatePage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      {/* Hero Section */}
      <div className="min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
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
                17 Knowledge Workers engineered for institutional commercial real estate — from USPAP-compliant valuations to CMBS structuring and lease abstraction by property type. They understand cap rates, promote structures, and co-tenancy clauses because that&apos;s what they were built to analyze.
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
              title="Lease Review & Abstraction"
              description="Institutional-grade lease abstraction at 99%+ accuracy, adapted for office, retail, and industrial property types. Output includes WALT/WALE calculations, rent roll reconstruction, concession tracking, and critical date calendars."
              highlight="Every lease abstracted to the last option."
            />
            <StackedCard
              title="CRE Underwriting & Financial Analysis"
              description="Multi-year pro forma modeling with revenue, expense, and CapEx scheduling. Waterfall distribution modeling with promote/catch-up/clawback structures and GP/LP allocation. Debt sizing via LTV, DSCR, and debt yield constraints."
              highlight="Underwritten all the way to the waterfall."
            />
            <StackedCard
              title="CRE Valuation — Three-Approach USPAP Compliant"
              description="Three-approach USPAP valuation: income (direct cap and DCF), sales comparison with adjustment grids, and cost approach. Specialized support for portfolio premiums, going concern valuations, partial interest discounts, and fund mark-to-market."
              highlight="Three approaches, one defensible value."
            />
            <StackedCard
              title="Capital Markets & Debt Advisory"
              description="CMBS, agency lending, mezzanine, and preferred equity structuring with intercreditor analysis. Balance sheet lending comparison across banks, life companies, and debt funds. Rate lock, defeasance, and prepayment modeling."
              highlight="The capital stack, structured to close."
            />
            <StackedCard
              title="Investment Memoranda & IC Preparation"
              description="Institutional-grade IC memoranda for PE funds, REITs, pension funds, and family offices. Investment thesis with market analysis, asset-level underwriting, and return projections. Exit strategy analysis with hold period scenarios."
              highlight="The memo the committee approves."
            />
          </div>
        </div>
      </section>

      {/* How the CRE Agents Are Built Differently */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6">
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
        subtitle="17 Specialized Knowledge Workers"
      />

      <CTASection
        title="See a CRE demo on data shaped like yours."
        description="The production work behind a CRE deal, the abstraction and the modelling and the memo, comes back finished and tied to source, so your team spends its time on the deal and not on the data entry."
        industry="Commercial Real Estate"
        seamlessTop
      />

      <Footer />
    </div>
  );
};

export default CommercialRealEstatePage;
