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

const InsurancePage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      {/* Hero Section */}
      <div className="min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                AI that scores fraud by<br />
                <span className="text-gray-400">line of business, not by keyword</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#0891b2' }}
              >
                26 Knowledge Workers engineered for insurance operations — from FNOL intake through reserve adequacy, underwriting triage through actuarial filing. They understand your book of business because they were built around it.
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
              title="Claims Review & Coverage Determination"
              description="Structured coverage analysis from insuring agreement through limits and deductibles. Policy interpretation applying plain meaning, ambiguity resolution, and reasonable expectations doctrine. Jurisdiction-aware fault analysis and individual case reserve methodology with subrogation offsets."
              highlight="Coverage read through the logic of the policy."
            />
            <StackedCard
              title="Fraud Detection & Investigation"
              description="Contextual fraud scoring where the same indicator is weighed differently by claim type. Network analysis to detect organized fraud rings across shared identities. Line-of-business-specific detection for auto, property, workers' comp, health, life, and liability claims."
              highlight="Catch the ring before it pays out."
            />
            <StackedCard
              title="Underwriting & Risk Assessment"
              description="Five-component risk analysis covering operations, hazards, loss history, management controls, and account characteristics. Four-tier submission triage from 24-hour priority to decline. Pricing through ISO/NCCI classification with experience modification and schedule rating."
              highlight="Price the risk you can actually see."
            />
            <StackedCard
              title="Actuarial Modeling & Reporting"
              description="Multi-method loss reserving (chain ladder, Bornhuetter-Ferguson, Cape Cod, stochastic) with reserve ranges and confidence intervals. All work meets ASOP standards. Rate development with credibility weighting and filing documentation targeting >95% first-submission approval."
              highlight="Reserves that hold up to the actuary."
            />
            <StackedCard
              title="Policy Administration & Compliance"
              description="Premium rating across ISO rules, NCCI classifications, experience mods, and territory factors at 99.9% calculation precision. Multi-jurisdiction regulatory compliance covering state-approved forms, filing requirements, and coverage mandates."
              highlight="Rated to the rule, in every state."
            />
          </div>
        </div>
      </section>

      {/* How the Insurance Agents Are Built Differently */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              How the Insurance Agents<br />
              <span className="text-gray-400">Are Built Differently</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
            {/* Claims Vocabulary */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Claims Vocabulary<br />
                <span className="text-gray-400">That&apos;s Actually Granular</span>
              </h3>
              <p
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                The insurance RAG profile uses smaller chunks (640 tokens) optimized for policy forms and tabular actuarial data. Query expansion understands that claim, loss, and incident are related — and that premium, rate, and pricing overlap but aren&apos;t identical. Preferred sources are insurance-specific: policy documents, claims data, underwriting guidelines, actuarial tables, loss run reports, reinsurance treaties, regulatory filings, and fraud indicators.
              </p>
            </div>
            {/* Authority Hierarchy */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Authority Hierarchy<br />
                <span className="text-gray-400">for Insurance</span>
              </h3>
              <p
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                State insurance regulations and NAIC model laws are treated as binding authority. ISO forms are authoritative. Actuarial tables are authoritative with statistical confidence requirements. Claims history is evidential. Industry benchmarks are reference-level. This hierarchy ensures that when an agent produces a coverage determination, it&apos;s reasoning from the right sources at the right confidence level.
              </p>
            </div>
            {/* Guardrails */}
            <div>
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Guardrails Built<br />
                <span className="text-gray-400">for Insurance</span>
              </h3>
              <p
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                No claim can be denied without investigation — strict enforcement. All denials must be explained in writing. The system cannot guarantee claim approval, commit to settlements beyond authority limits, or disclose SIU investigations to claimants. Unfair Claims Practices Act compliance enforced. Human review required for: claim denials over $50K, coverage disputes, bad faith allegations, SIU referrals, catastrophe settlements, and reinsurance notifications.
              </p>
            </div>
          </div>
        </div>
      </section>


      <IndustryAgentsSection 
        industry="Insurance" 
        title="Your Insurance Team"
        subtitle="26 Specialized Knowledge Workers"
      />

      <CTASection
        title="See an Insurance demo on data shaped like yours."
        description="The platform turns the slow, document-heavy parts of insurance work into finished files your team reviews, with the coverage reasoning attached so an examiner can stand behind the call."
        industry="Insurance"
        seamlessTop
      />

      <Footer />
    </div>
  );
};

export default InsurancePage;
