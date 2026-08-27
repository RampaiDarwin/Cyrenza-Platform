"use client";

import React, { useRef } from 'react';
import { Link } from '@/lib/navigation';
import { motion, useScroll, useTransform } from 'framer-motion';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';
import { SEO } from '@/components/SEO';
import { getPageSEO } from '@/config/seoConfig';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
/* ─── The deal lifecycle ─── */
const verticals = [
  { name: 'Instruction', examples: 'The assignment, evidence cut-off, output, and decision being supported' },
  { name: 'Evidence', examples: 'Source material, versions, missing information, conflicts, and approved assumptions' },
  { name: 'Professional work', examples: 'Structured schedules, deterministic calculations, analysis, exceptions, and draft materials' },
  { name: 'Authority', examples: 'Professional review, corrections, acceptance, approval, and the client decision' },
];

/* ─── Stats ─── */
const stats = [
  { value: '1', label: 'Initial bounded assignment' },
  { value: '3', label: 'Initial eligible property types' },
  { value: 'Client', label: 'Retains judgment and authority' },
];

/* ─── Prose paragraphs ─── */
const proseTexts = [
  'Cyrenza exists because professional commercial real estate work should remain connected to the evidence, calculations, review, and authority that produced it.',
  'AI is an execution layer. The authoritative product is the connected record of the instruction, evidence, structured facts, calculations, exceptions, work products, review, authority, decision, and later outcome.',
  'Cyrenza is pre-commercial and is validating one bounded acquisition assignment before making broader claims. We will not turn controlled capability into customer proof or describe draft work as approved professional output.',
];

// Flatten all words with paragraph breaks for continuous indexing
const allWords: { word: string; paragraphIndex: number }[] = [];
proseTexts.forEach((text, pi) => {
  text.split(' ').forEach((word) => {
    allWords.push({ word, paragraphIndex: pi });
  });
});

/* ─── Word-by-word scroll reveal ─── */
function RevealWord({ word, scrollYProgress, wordIndex, totalWords }: {
  word: string;
  scrollYProgress: ReturnType<typeof useScroll>['scrollYProgress'];
  wordIndex: number;
  totalWords: number;
}) {
  const start = wordIndex / totalWords;
  const end = Math.min(start + 1 / totalWords + 0.02, 1);
  const color = useTransform(scrollYProgress, [start, end], ['#d1d5db', '#000000']);
  return (
    <motion.span style={{ color }} className="inline">
      {word}
    </motion.span>
  );
}

function RevealProseSection() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.85', 'end 0.4'],
  });

  const totalWords = allWords.length;
  let globalIndex = 0;

  // Group words back into paragraphs for rendering
  const paragraphs: { word: string; globalIdx: number }[][] = [];
  let currentParagraph = 0;
  let currentGroup: { word: string; globalIdx: number }[] = [];

  allWords.forEach((item) => {
    if (item.paragraphIndex !== currentParagraph) {
      paragraphs.push(currentGroup);
      currentGroup = [];
      currentParagraph = item.paragraphIndex;
    }
    currentGroup.push({ word: item.word, globalIdx: globalIndex++ });
  });
  paragraphs.push(currentGroup);

  return (
    <div ref={ref} className="max-w-3xl space-y-8">
      {paragraphs.map((words, pi) => (
        <p
          key={pi}
          className="text-2xl md:text-3xl font-normal tracking-[-0.025em] leading-snug"
          style={{ fontFamily: "var(--font-editorial)" }}
        >
          {words.map((item, i) => (
            <React.Fragment key={item.globalIdx}>
              <RevealWord
                word={item.word}
                scrollYProgress={scrollYProgress}
                wordIndex={item.globalIdx}
                totalWords={totalWords}
              />
              {i < words.length - 1 ? ' ' : ''}
            </React.Fragment>
          ))}
        </p>
      ))}
    </div>
  );
}

export const About: React.FC = () => {
  const aboutSEO = getPageSEO('about');

  return (
    <div className="bg-white flex flex-col">
      <SEO {...aboutSEO} />
      <LandingHeader />

      {/* ─── Hero ─── */}
      <div className="flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.025em] text-black leading-tight">
              A professional work system<br />
              <span className="text-gray-400">for commercial real estate firms.</span>
            </h1>
            <p
              className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.025em] leading-snug max-w-2xl text-black"
              style={{ fontFamily: "var(--font-editorial)" }}
            >
              A firm gives Cyrenza a defined instruction and the relevant evidence. Cyrenza prepares the source-connected schedules, analysis, and decision materials required to advance the work. The firm&apos;s professionals retain judgment and authority.
            </p>
          </div>
          <div className="border-t border-gray-100 mt-10"></div>
        </div>
      </div>

      {/* ─── Stats ─── */}
      <section className="w-full py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-[85rem] mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-3">
              {stats.map((stat, i) => (
                <div key={stat.label} className={`py-8 flex flex-col items-start ${i < stats.length - 1 ? 'sm:border-r sm:border-gray-200 sm:pr-8' : ''} ${i > 0 ? 'sm:pl-8' : ''} ${i > 0 ? 'border-t sm:border-t-0 border-gray-200 pt-8 sm:pt-8' : ''}`}>
                  <span className="text-6xl md:text-7xl font-normal tracking-[-0.025em] text-black">{stat.value}</span>
                  <span className="mt-3 text-sm font-normal tracking-[-0.025em] text-gray-500">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── Who We Are — word-by-word scroll reveal, in a card ─── */}
      <section className="w-full py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-[85rem] mx-auto">
            <div className="bg-[#F5F5F5] p-8 md:p-12 lg:p-16">
              <RevealProseSection />
            </div>
          </div>
        </div>
      </section>

      {/* ─── Gradient fade: white → gray ─── */}
      <div className="w-full h-40 bg-gradient-to-b from-white to-[#f5f5f5]" aria-hidden="true" />

      {/* ─── Verticals — two-column layout ─── */}
      <section className="w-full py-24 bg-[#F5F5F5]">
        <div className="px-4 md:px-6">
          <div className="max-w-[85rem] mx-auto">
            <div className="flex flex-col lg:flex-row lg:gap-24">
              {/* Left column — intro */}
              <div className="lg:w-1/3 mb-10 lg:mb-0 lg:sticky lg:top-32 lg:self-start">
                <h2
                  className="text-2xl font-medium tracking-[-0.025em] text-black mb-6"
                  style={{ fontFamily: "var(--font-editorial)" }}
                >
                  One connected professional record
                </h2>
                <p className="text-lg font-normal tracking-[-0.025em] text-black leading-relaxed">
                  Cyrenza is built so the work supporting a CRE decision does not become separated from its sources, calculations, exceptions, review state, and authorized decision.
                </p>
                <Link
                  to="/#work"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-normal tracking-[-0.025em] text-black hover:text-gray-600 transition-colors group"
                >
                  See how the work is handled
                  <ArrowUpRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-black transition-colors" />
                </Link>
              </div>
              {/* Right column — list */}
              <div className="lg:w-2/3 border-t border-gray-300">
                {verticals.map((v) => (
                  <div key={v.name} className="border-b border-gray-300 py-5 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-8">
                    <h3
                      className="text-lg font-medium tracking-[-0.025em] text-black sm:w-56 shrink-0"
                      style={{ fontFamily: "var(--font-editorial)" }}
                    >
                      {v.name}
                    </h3>
                    <p className="text-lg font-normal tracking-[-0.025em] text-black leading-relaxed">
                      {v.examples}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Gradient fade: gray → white ─── */}
      <div className="w-full h-40 bg-gradient-to-b from-[#f5f5f5] to-white" aria-hidden="true" />

      {/* ─── Bottom links — compact 3-column ─── */}
      <section className="w-full py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-[85rem] mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
              <div>
                <h3
                  className="text-lg font-medium tracking-[-0.025em] text-black mb-3"
                  style={{ fontFamily: "var(--font-editorial)" }}
                >
                  Initial work
                </h3>
                <p className="text-lg font-normal tracking-[-0.025em] text-black leading-relaxed mb-4">
                  Single-asset acquisition underwriting reconstruction for eligible income-producing industrial, office, and retail properties.
                </p>
                <Link
                  to="/#work"
                  className="inline-flex items-center gap-2 text-sm font-normal tracking-[-0.025em] text-black hover:text-gray-600 transition-colors group"
                >
                  Review the assignment
                  <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-black transition-colors" />
                </Link>
              </div>
              <div>
                <h3
                  className="text-lg font-medium tracking-[-0.025em] text-black mb-3"
                  style={{ fontFamily: "var(--font-editorial)" }}
                >
                  Responsibility
                </h3>
                <p className="text-lg font-normal tracking-[-0.025em] text-black leading-relaxed mb-4">
                  Cyrenza prepares professional work. Authorized client professionals review, accept, approve, and make the decision.
                </p>
                <Link
                  to="/contact/sales"
                  className="inline-flex items-center gap-2 text-sm font-normal tracking-[-0.025em] text-black hover:text-gray-600 transition-colors group"
                >
                  Discuss the boundary
                  <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-black transition-colors" />
                </Link>
              </div>
              <div>
                <h3
                  className="text-lg font-medium tracking-[-0.025em] text-black mb-3"
                  style={{ fontFamily: "var(--font-editorial)" }}
                >
                  Careers
                </h3>
                <p className="text-lg font-normal tracking-[-0.025em] text-black leading-relaxed mb-4">
                  We are building the institution and production system required to advance governed professional CRE work.
                </p>
                <Link
                  to="/careers"
                  className="inline-flex items-center gap-2 text-sm font-normal tracking-[-0.025em] text-black hover:text-gray-600 transition-colors group"
                >
                  Learn about careers
                  <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-black transition-colors" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CTASection
        title="Work with Cyrenza"
        description="Initial access is limited to principal CRE investors with active acquisition teams and eligible income-producing property transactions."
        industry="Commercial Real Estate"
        ctaHref="/contact/sales"
        ctaLabel="Request access"
      />
      <Footer />
    </div>
  );
};
