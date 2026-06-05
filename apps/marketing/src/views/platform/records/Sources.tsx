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

const SourcesPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />

      {/* Hero */}
      <div className="flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              Every claim,<br />
              <span className="text-gray-400">traced to its origin.</span>
            </h1>
            <p className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black" style={serif}>
              Professionals cannot review work they cannot verify. Sources is the layer that makes every Cyrenza deliverable auditable, by tracing each claim back to the document or data point it came from.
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
              How Sources<br />
              <span className="text-gray-400">holds up</span>
            </h2>
          </div>

          <div>
            <StackedCard title="Why it exists" highlight="Accountability attached to the work.">
              <p>
                A finished deliverable is only useful to a professional firm if the person approving it can stand behind the work. Sources attaches that accountability to the work. When a variance report cites a figure or a contract review flags a clause, the reviewer can follow the citation to the original.
              </p>
            </StackedCard>

            <StackedCard title="How it works" highlight="Provenance travels with the deliverable.">
              <p>
                As a Worker executes, it records the provenance of what it produces. The reasoning trail and the source citations travel with the Artifact, so review is a matter of checking the work rather than reconstructing it.
              </p>
            </StackedCard>
          </div>
        </div>
      </section>

      <CTASection
        title="See the reasoning trail in a demo."
        description="Follow a finished deliverable back to the source it came from, on data shaped like yours."
      />
      <Footer />
    </div>
  );
};

export default SourcesPage;
