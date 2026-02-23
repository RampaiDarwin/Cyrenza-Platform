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
import { industryAgents } from '@/data/industryAgents';

/* ─── Featured Knowledge Workers (one per vertical, best gradient avatars) ─── */
const featuredWorkerIds = [5, 65, 11, 26, 71, 34, 59, 46];
const featuredWorkers = featuredWorkerIds.map(id => industryAgents.find(a => a.id === id)!);


/* ─── Verticals ─── */
const verticals = [
  { name: 'Finance', examples: 'Valuation modeling, FP&A analysis, credit risk review' },
  { name: 'Legal & Compliance', examples: 'Contract review, regulatory research, compliance advisory' },
  { name: 'Residential Real Estate', examples: 'Property analysis, market intelligence, transaction support' },
  { name: 'Commercial Real Estate', examples: 'Lease abstraction, CRE underwriting, investment memos' },
  { name: 'Insurance', examples: 'Claims review, underwriting research, actuarial modeling' },
  { name: 'Consulting', examples: 'Market research, competitor intelligence, strategy development' },
  { name: 'Marketing', examples: 'Brand strategy, content analysis, campaign optimization' },
  { name: 'Business Operations', examples: 'Process improvement, procurement research, compliance filing' },
];

/* ─── Stats ─── */
const stats = [
  { value: '80', label: 'AI Knowledge Workers' },
  { value: '8', label: 'Industry Verticals' },
  { value: '4', label: 'AI Model Providers' },
];

/* ─── Prose paragraphs ─── */
const proseTexts = [
  'Cyrenza exists because the gap between the expertise organizations need and the expertise they can access shapes almost every business decision. A growing company shouldn\u2019t have to choose between hiring a full team of specialists and operating without the analysis those specialists provide.',
  'We build AI Knowledge Workers that are specialists, not generalists. Each one understands the vocabulary, standards, and patterns of their field. A financial analyst that reads balance sheets differently than a contract reviewer reads indemnification clauses. They show their reasoning, cite their sources, and say when they\u2019re uncertain. They\u2019re built to support human decision-making, not to bypass it.',
  'Our vision is a world where expertise scales with ambition. Where a ten-person firm has access to the same quality of financial analysis, legal review, or market research as a Fortune 500 company. Where the barrier is whether you know what your industry needs, not whether you have headcount.',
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
          className="text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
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
      <div className="px-4 md:px-6 flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              AI Knowledge Workers<br />
              <span className="text-gray-400">for the enterprises that need them most.</span>
            </h1>
            <p
              className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Eighty domain specialists across eight industries. Each built to work the way practitioners actually work.
            </p>
          </div>
          <div className="border-t border-gray-100 mt-10"></div>
        </div>
      </div>

      {/* ─── Stats ─── */}
      <section className="w-full py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-3">
              {stats.map((stat, i) => (
                <div key={stat.label} className={`py-8 flex flex-col items-start ${i < stats.length - 1 ? 'sm:border-r sm:border-gray-200 sm:pr-8' : ''} ${i > 0 ? 'sm:pl-8' : ''} ${i > 0 ? 'border-t sm:border-t-0 border-gray-200 pt-8 sm:pt-8' : ''}`}>
                  <span className="text-6xl md:text-7xl font-normal tracking-[-0.07em] text-black">{stat.value}</span>
                  <span className="mt-3 text-sm font-normal tracking-[-0.07em] text-gray-500">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── Who We Are — word-by-word scroll reveal ─── */}
      <section className="w-full py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-6xl mx-auto">
            <RevealProseSection />
          </div>
        </div>
      </section>

      {/* ─── Gradient fade: white → gray ─── */}
      <div className="w-full h-40 bg-gradient-to-b from-white to-[#f5f5f5]" aria-hidden="true" />

      {/* ─── Verticals — two-column layout ─── */}
      <section className="w-full py-24 bg-[#F5F5F5]">
        <div className="px-4 md:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col lg:flex-row lg:gap-24">
              {/* Left column — intro */}
              <div className="lg:w-1/3 mb-10 lg:mb-0 lg:sticky lg:top-32 lg:self-start">
                <h2
                  className="text-2xl font-medium tracking-[-0.07em] text-black mb-6"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  Eight Verticals
                </h2>
                <p className="text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                  Each Knowledge Worker is designed for a specific professional function within one industry. Not a generalist pretending to have expertise.
                </p>

                {/* Featured Knowledge Workers */}
                <div className="mt-8 flex flex-col gap-2.5">
                  {featuredWorkers.map((worker) => (
                    <div key={worker.id} className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full overflow-hidden shrink-0">
                        <img
                          src={worker.gradient}
                          alt={worker.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="text-sm font-normal tracking-[-0.07em] text-black">
                        {worker.name}
                      </span>
                    </div>
                  ))}
                </div>
                <Link
                  to="/knowledge-workers"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-normal tracking-[-0.07em] text-black hover:text-gray-600 transition-colors group"
                >
                  View all 80 Knowledge Workers
                  <ArrowUpRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-black transition-colors" />
                </Link>
              </div>
              {/* Right column — list */}
              <div className="lg:w-2/3 border-t border-gray-300">
                {verticals.map((v) => (
                  <div key={v.name} className="border-b border-gray-300 py-5 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-8">
                    <h3
                      className="text-lg font-medium tracking-[-0.07em] text-black sm:w-56 shrink-0"
                      style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                    >
                      {v.name}
                    </h3>
                    <p className="text-lg font-normal tracking-[-0.07em] text-gray-500 leading-relaxed">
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
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
              <div>
                <h3
                  className="text-lg font-medium tracking-[-0.07em] text-black mb-3"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  Trust &amp; Security
                </h3>
                <p className="text-lg font-normal tracking-[-0.07em] text-gray-500 leading-relaxed mb-4">
                  AES-256 encryption, tenant isolation, no model training on customer data. GDPR, CCPA, and HIPAA ready.
                </p>
                <Link
                  to="/security"
                  className="inline-flex items-center gap-2 text-sm font-normal tracking-[-0.07em] text-black hover:text-gray-600 transition-colors group"
                >
                  Security details
                  <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-black transition-colors" />
                </Link>
              </div>
              <div>
                <h3
                  className="text-lg font-medium tracking-[-0.07em] text-black mb-3"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  Our Story
                </h3>
                <p className="text-lg font-normal tracking-[-0.07em] text-gray-500 leading-relaxed mb-4">
                  Why we built Cyrenza, how we think about specialization, and what we believe about the future of professional work.
                </p>
                <Link
                  to="/company/story"
                  className="inline-flex items-center gap-2 text-sm font-normal tracking-[-0.07em] text-black hover:text-gray-600 transition-colors group"
                >
                  Read our story
                  <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-black transition-colors" />
                </Link>
              </div>
              <div>
                <h3
                  className="text-lg font-medium tracking-[-0.07em] text-black mb-3"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  Careers
                </h3>
                <p className="text-lg font-normal tracking-[-0.07em] text-gray-500 leading-relaxed mb-4">
                  We're building the future of professional AI, purpose-built for the industries where expertise matters most.
                </p>
                <Link
                  to="/careers"
                  className="inline-flex items-center gap-2 text-sm font-normal tracking-[-0.07em] text-black hover:text-gray-600 transition-colors group"
                >
                  View open roles
                  <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-black transition-colors" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CTASection
        title="Ready to put AI to work?"
        description="Deploy AI Knowledge Workers purpose-built for Finance, Legal, Real Estate, Marketing, Insurance, and Consulting, handling everything from financial analysis to contract review to market research, each engineered for the vertical it serves."
      />
      <Footer />
    </div>
  );
};
