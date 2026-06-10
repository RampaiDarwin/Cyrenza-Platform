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

const ArtifactsPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />

      {/* Hero */}
      <div className="flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              Finished work,<br />
              <span className="text-gray-400">not work suggestions.</span>
            </h1>
            <p className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black" style={serif}>
              An Artifact is the deliverable a Worker produces. A lease abstract, an underwriting model, an IC memo, a covenant report. It is the output your team reviews and signs.
            </p>
          </div>
          <div className="border-t border-gray-100 mt-10" />
        </div>
      </div>

      {/* Stacked cards */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              What you<br />
              <span className="text-gray-400">get back</span>
            </h2>
          </div>

          <div>
            <StackedCard title="Work that compounds" highlight="Today&rsquo;s deliverable is tomorrow&rsquo;s context.">
              <p>
                Artifacts are versioned and organised, so a finished deliverable does not vanish into an inbox. It becomes part of your firm&rsquo;s record, available to inform the next task. The market study completed this quarter is context for the one assigned next quarter.
              </p>
            </StackedCard>

            <StackedCard title="Reviewed before it reaches you" highlight="Editorial pass before it lands.">
              <p>
                Customer-facing Workers are paired with system reviewers, internal specialists that check an Artifact before it is returned. The work that reaches your team has already passed an editorial pass against the standards of its industry.
              </p>
            </StackedCard>
          </div>
        </div>
      </section>

      <CTASection
        title="See the deliverables in a demo."
        description="Watch a Worker return a finished, review-ready Artifact — every figure cited — on data shaped like yours."
      />
      <Footer />
    </div>
  );
};

export default ArtifactsPage;
