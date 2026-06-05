"use client";

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { IndustryAgentsSection } from '@/components/solutions/IndustryAgentsSection';
import { CTASection } from '@/components/landing/CTASection';

// Stacked card component - horizontal stacking right to left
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

const LegalPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      {/* Hero Section */}
      <div className="min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                AI that reviews clauses,<br />
                <span className="text-gray-400">not just documents</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#1d4ed8' }}
              >
                28 Knowledge Workers engineered for precision legal analysis. From playbook deviation tracking to Shepardized case law research, they produce work product your general counsel can actually use.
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
              title="Contract Review & Risk Analysis"
              description="Clause-level extraction across SaaS, MSA, licensing, procurement, and M&A agreements. Every clause classified by risk severity, compared against your playbook, with deviations flagged against market-standard benchmarks."
              highlight="Every clause read like a senior associate would."
            />
            <StackedCard
              title="Case Law Research & Citation"
              description="Structured research from issue identification through synthesis. Every authority ranked by weight with Shepardize/KeyCite verification. Adverse authority proactively identified with distinguishing arguments. All citations in Bluebook format."
              highlight="Every authority checked, every adverse case surfaced."
            />
            <StackedCard
              title="Discovery & Document Review"
              description="Multi-tier document coding with 99%+ relevance accuracy and 100% privilege capture. Case timeline development linking events, documents, and witnesses. QC review with statistical sampling and inter-rater reliability exceeding 85%."
              highlight="Nothing privileged slips through."
            />
            <StackedCard
              title="Compliance & Regulatory"
              description="Multi-framework gap analysis spanning financial regulation, data privacy, healthcare compliance, anti-corruption, and sanctions. Covers emerging areas like AI governance and ESG disclosure. Risk-based program design aligned to COSO."
              highlight="Every framework, one gap analysis."
            />
            <StackedCard
              title="Litigation Strategy & Support"
              description="Probability-weighted case valuation across best, expected, and worst case scenarios. Weighted risk scoring across liability, damages, procedural, and practical factors. Full motion practice support with 24-hour turnaround targets."
              highlight="The case valued before you file."
            />
          </div>
        </div>
      </section>

      {/* How the Legal Agents Are Built Differently */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              How the Legal Agents<br />
              <span className="text-gray-400">Are Built Differently</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
            {/* Precision Retrieval */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Precision Retrieval<br />
                <span className="text-gray-400">for Legal Work</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Faithfulness threshold set at 0.9 — the highest of any vertical. 1,024-token chunks preserve full clause integrity. The system understands that contract, agreement, and covenant are synonyms — and that breach, violation, and default carry different legal weight depending on context.
              </p>
            </div>
            {/* Authority-Weighted Reasoning */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Authority-Weighted<br />
                <span className="text-gray-400">Reasoning</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                The legal ontology encodes stare decisis. Supreme Court opinions override Circuit Courts, which override District Courts. Statutes and the CFR are binding. Restatements are persuasive. Law review articles are reference-level only. Every source carries a base weight, confidence floor, and temporal validity.
              </p>
            </div>
            {/* Guardrails */}
            <div>
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Guardrails Built<br />
                <span className="text-gray-400">for Legal Practice</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                These agents cannot provide final legal advice, file court documents, or waive privilege. Every analysis requires human review by qualified counsel. Ethical wall enforcement ensures matter separation. All decisions are logged with 7-year retention, immutable and tamper-evident.
              </p>
            </div>
          </div>
        </div>
      </section>


      <IndustryAgentsSection 
        industry="Legal" 
        title="Your Legal Team"
        subtitle="28 Specialized Knowledge Workers"
      />

      <CTASection
        title="See a Legal demo on data shaped like yours."
        description="Every output traces back to the authority it relies on. A senior associate reviews finished work rather than building it, and the work arrives in the form the firm would file or send."
        industry="Legal"
        seamlessTop
      />

      <Footer />
    </div>
  );
};

export default LegalPage;
