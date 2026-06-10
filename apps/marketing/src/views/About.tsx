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
  { name: 'Abstract', examples: 'Leases and rent rolls into structured, source-cited data' },
  { name: 'Underwrite', examples: 'NOI, DSCR, debt yield and IRR — with every input traceable' },
  { name: 'Memo', examples: 'The IC or credit memo, adversarially reviewed, ready to sign' },
  { name: 'Monitor', examples: 'Covenants, expiries and portfolio reporting from the same data' },
];

/* ─── Stats ─── */
const stats = [
  { value: '1', label: 'Vertical: Commercial Real Estate' },
  { value: '4', label: 'Stages of the Deal Lifecycle' },
  { value: '100%', label: 'Figures Cited to Source' },
];

/* ─── Prose paragraphs ─── */
const proseTexts = [
  'We believe professional firms bill for judgment and pay for production, and that the production layer is where AI should do its work.',
  'We believe a tool that claims to serve every industry usually serves none of them well, which is why we build for one vertical, commercial real estate, to a depth a generalist cannot reach. And we believe a specialist is only as good as the context it carries into a task, which is why the Context Fabric sits at the centre of everything we build.',
  'What we are building is a workforce that produces finished, review-ready work, a platform that knows your firm before it begins, and a company that earns the trust of professional firms by being honest about what AI does well and what it does not.',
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
      <div className="flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              We build the workforce<br />
              <span className="text-gray-400">beneath professional work.</span>
            </h1>
            <p
              className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Cyrenza is the AI platform for commercial real estate. We build specialists for each stage of the deal — abstraction, underwriting, the memo, monitoring — and we build them to do the production work that sits beneath every deliverable a principal signs.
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
                  <span className="text-6xl md:text-7xl font-normal tracking-[-0.07em] text-black">{stat.value}</span>
                  <span className="mt-3 text-sm font-normal tracking-[-0.07em] text-gray-500">{stat.label}</span>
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
                  className="text-2xl font-medium tracking-[-0.07em] text-black mb-6"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  One Vertical, the Whole Deal
                </h2>
                <p className="text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                  Cyrenza is built for commercial real estate and nothing else. Each Worker is designed for a specific stage of the deal. Not a generalist pretending to have expertise.
                </p>
                <Link
                  to="/workflows"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-normal tracking-[-0.07em] text-black hover:text-gray-600 transition-colors group"
                >
                  See the deal workflows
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
          <div className="max-w-[85rem] mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
              <div>
                <h3
                  className="text-lg font-medium tracking-[-0.07em] text-black mb-3"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  Trust &amp; Security
                </h3>
                <p className="text-lg font-normal tracking-[-0.07em] text-gray-500 leading-relaxed mb-4">
                  Your documents stay in your tenant, isolated at the database layer. AES-256 at rest, TLS 1.3 in transit, full audit trails.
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
                  We're building the future of professional AI, purpose-built for commercial real estate, where expertise matters most.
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
        industry="Commercial Real Estate"
        ctaHref="/contact/sales"
        ctaLabel="Request a pilot memo"
      />
      <Footer />
    </div>
  );
};
