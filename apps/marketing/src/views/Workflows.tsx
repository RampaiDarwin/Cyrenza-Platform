"use client";

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';
import { catalogueGroups, catalogueCount } from '@/data/deliverables';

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
    title: 'Rent roll to normalised, source-cited dataset',
    input: 'A rent roll in whatever shape it arrived',
    specialist: 'The Rent Roll Normalisation Worker',
    deliverable: 'A normalised tenancy schedule with every field cited to its source page, and a variance register wherever the documents disagree.',
  },
  {
    title: 'Lease file to clause-level abstract',
    input: 'A commercial lease and its amendments',
    specialist: 'The Lease Review and Abstracting Worker',
    deliverable: 'A clause-level abstract covering base rent, escalations, recoveries, renewal options and co-tenancy — each entry cited to document and page.',
  },
  {
    title: 'Deal documents to underwriting model',
    input: 'Rent roll, leases and operating statements',
    specialist: 'The CRE Underwriting Worker',
    deliverable: 'A multi-year model with NOI, DSCR, debt yield and IRR, sensitivity tables on the assumptions that matter, and every input traceable to its source.',
  },
  {
    title: 'Underwriting to investment committee memo',
    input: 'The underwritten deal and your house template',
    specialist: 'The IC Memo Worker',
    deliverable: 'An IC memo with thesis, market context, return projections and exit scenarios — adversarially reviewed, with anything unverified flagged rather than hidden.',
  },
  {
    title: 'Borrower package to credit memo',
    input: 'A borrower package',
    specialist: 'The Credit Memo Worker',
    deliverable: 'A credit memo with sizing against LTV, DSCR and debt-yield constraints, risks and mitigants, and covenant recommendations — every figure cited.',
  },
  {
    title: 'Loan and lease corpus to covenant monitor',
    input: 'Executed loan documents and the lease corpus',
    specialist: 'The Portfolio Monitoring Worker',
    deliverable: 'A covenant and critical-date calendar with headroom tracking — every alert carrying the source clause and the current numbers.',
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
              A deal workflow is the clearest way to understand Cyrenza. Each one names the deal documents you give the platform, the specialist that does the work, and the finished, source-cited deliverable that returns.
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
              How Deal Workflows<br />
              <span className="text-gray-400">run</span>
            </h2>
          </div>

          <div>
            <StackedCard title="Proof, not description" highlight="Every workflow is a real path from deal documents to a cited deliverable.">
              <p>
                The rest of the site describes what Cyrenza does. This page is the proof of it. Every workflow below is a real path through the platform — from documents your firm already has to a deliverable your team reviews and signs, with every figure tied back to its source.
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

      {/* The full deliverables catalogue (spec Addendum 2) — every item backed
          by a live agent and a synthesis template. Listed plainly. */}
      <section id="catalogue" className="w-full pb-24 bg-white scroll-mt-24">
        <div className="px-4 md:px-6">
          <div className="max-w-[85rem] mx-auto">
            <div className="mb-12">
              <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
                The full<br />
                <span className="text-gray-400">catalogue</span>
              </h2>
              <p className="mt-6 max-w-2xl text-lg font-normal tracking-[-0.07em] text-gray-500 leading-relaxed">
                {catalogueCount} further deliverables beyond the proven trio — each produced by a specialist trained on that deliverable, each returned with its sources attached.
              </p>
            </div>
            <div className="max-w-3xl border-t border-gray-200">
              {catalogueGroups.map((group) => (
                <div key={group.label} className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-8 border-b border-gray-200 py-5">
                  <span className="text-lg font-medium tracking-[-0.07em] text-black sm:w-64 shrink-0" style={serif}>
                    {group.label}
                  </span>
                  <span className="text-lg font-normal tracking-[-0.07em] text-gray-500 leading-relaxed">
                    {group.items.join(' · ')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CTASection
        title="Find the workflow that matches your desk."
        description="A pilot runs on your documents, not a canned demo — send us a rent roll and watch the workflow your team actually needs come back cited."
        industry="Commercial Real Estate"
        ctaHref="/contact/sales"
        ctaLabel="Request a pilot memo"
      />
      <Footer />
    </div>
  );
};

export default WorkflowsPage;
