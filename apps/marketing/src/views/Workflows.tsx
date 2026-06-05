"use client";

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

const serif = { fontFamily: "'Playfair Display', Georgia, serif" } as const;

// Stacked card — mirrors the Solutions / landing card anatomy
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
    <motion.div ref={cardRef} style={{ opacity, scale, y }} className="w-full py-4">
      <div className="min-h-[28rem] md:min-h-[32rem] lg:min-h-[38rem] bg-[#F5F5F5] p-6 md:p-8 lg:p-12 flex flex-col justify-between">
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
          style={serif}
        >
          {highlight}
        </p>
      </div>
    </motion.div>
  );
};

const workflows = [
  {
    title: 'Data room to due diligence memo',
    input: 'A populated M&A data room',
    specialist: 'The M&A Due Diligence Worker',
    deliverable: 'A full diligence memo with representations, warranties, indemnity and closing conditions mapped.',
  },
  {
    title: 'Financials to LBO model and IC narrative',
    input: 'Target company financials',
    specialist: 'The LBO Model and Narrative Worker',
    deliverable: 'A multi-year model with sources and uses, a debt schedule, an IRR and MOIC scenario set, and the value-creation thesis written out.',
  },
  {
    title: 'Lease document to lease abstract',
    input: 'A commercial lease',
    specialist: 'The Lease Review and Abstracting Worker',
    deliverable: 'A clause-level abstract covering base rent, escalations, recoveries, renewal options and co-tenancy.',
  },
  {
    title: 'Claim file to adjudication-ready claims file',
    input: 'A submitted claim and policy',
    specialist: 'The Claims Review Worker',
    deliverable: 'A structured claims file with coverage analysis, liability assessment, reserve setting and a fraud screen.',
  },
  {
    title: 'Source material to tier-one slide deck',
    input: 'Engagement research and data',
    specialist: 'The MBB Slide Builder Worker',
    deliverable: 'A slide deck with action titles, charts and an answer-first storyline.',
  },
  {
    title: 'Contract to redlined contract',
    input: 'A draft commercial agreement',
    specialist: 'The Contract Review and Drafting Worker',
    deliverable: 'A redlined contract with non-standard terms and risk allocation annotated.',
  },
];

const WorkflowsPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />

      {/* Hero */}
      <div className="flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              See exactly<br />
              <span className="text-gray-400">what comes back.</span>
            </h1>
            <p className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black" style={serif}>
              A workflow is the clearest way to understand Cyrenza. Each one names what you give the platform, the specialist that does the work, and the finished deliverable that returns.
            </p>
          </div>
          <div className="border-t border-gray-100 mt-10" />
        </div>
      </div>

      {/* Intro */}
      <section className="w-full pt-24 pb-12 bg-white">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              How Workflows<br />
              <span className="text-gray-400">run</span>
            </h2>
          </div>

          <div>
            <StackedCard title="Proof, not description" highlight="Every workflow is a real path from input to deliverable.">
              <p>
                The pages above describe what each industry’s workforce can do. This page is the proof of it. Every workflow below is a real path through the platform, from a starting input your firm already has to a deliverable your team reviews and ships.
              </p>
            </StackedCard>
          </div>
        </div>
      </section>

      {/* Flagship workflows */}
      <section className="w-full pb-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-[85rem] mx-auto border-t border-gray-200">
            {workflows.map((wf) => (
              <div key={wf.title} className="border-b border-gray-200 py-8 max-w-3xl">
                <h3 className="text-xl md:text-2xl font-normal tracking-[-0.07em] text-black mb-5" style={serif}>{wf.title}</h3>
                <dl className="space-y-3">
                  {[['Input', wf.input], ['Specialist', wf.specialist], ['Deliverable', wf.deliverable]].map(([k, v]) => (
                    <div key={k} className="flex flex-col sm:flex-row sm:gap-6">
                      <dt className="text-xs uppercase tracking-[-0.04em] text-gray-400 sm:w-28 shrink-0 pt-0.5">{k}</dt>
                      <dd className="text-base font-normal tracking-[-0.07em] text-gray-700 leading-relaxed">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CTASection
        title="Find the workflow that matches your work."
        description="A Cyrenza demo runs on data shaped like yours, in your industry, so you watch a specialist run the workflow your team actually needs."
      />
      <Footer />
    </div>
  );
};

export default WorkflowsPage;
