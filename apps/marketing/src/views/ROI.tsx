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

const framework = [
  { step: 'Establish', body: 'How much of your team’s time currently goes to production work rather than judgment.' },
  { step: 'Estimate', body: 'How much of that production a specialist workforce can take on.' },
  { step: 'Translate', body: 'The freed capacity into the work your firm could now accept. The figure that matters is not the hours, it is the additional engagements those hours make possible.' },
];

const ROIPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />

      {/* Hero */}
      <div className="flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              The right question is not<br />
              <span className="text-gray-400">how much time you save.</span>
            </h1>
            <p className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black" style={serif}>
              Time saved is the small version of the story. The real shift is execution capacity, the amount of finished, review-ready work a team can produce without adding headcount. A firm that doubles its production capacity does not just work faster. It takes on work it could not take on before.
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
              The case<br />
              <span className="text-gray-400">for Cyrenza</span>
            </h2>
          </div>

          <div>
            <StackedCard title="How to think about the business case" highlight="More production from the same people.">
              <p>
                A professional firm bills for judgment and pays for production. Production is the layer Cyrenza takes on. The business case is built by looking at the production work behind your firm’s deliverables, the modelling, the abstraction, the research, the drafting, the review, and asking how much more of it your team could move through with the same people.
              </p>
            </StackedCard>
          </div>
        </div>
      </section>

      {/* Building the case */}
      <section className="w-full py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-[85rem] mx-auto">
            <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={serif}>Building the case for your firm</h2>
            <p className="max-w-2xl text-lg font-normal tracking-[-0.07em] text-black leading-relaxed mb-8">
              The framework has three steps.
            </p>
            <div className="max-w-3xl border-t border-gray-200">
              {framework.map((f, i) => (
                <div key={f.step} className="flex flex-col sm:flex-row sm:gap-8 border-b border-gray-200 py-6">
                  <div className="sm:w-48 shrink-0 flex items-baseline gap-3">
                    <span className="text-sm text-gray-400">{String(i + 1).padStart(2, '0')}</span>
                    <span className="text-lg font-medium tracking-[-0.07em] text-black" style={serif}>{f.step}</span>
                  </div>
                  <p className="text-lg font-normal tracking-[-0.07em] text-gray-500 leading-relaxed">{f.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CTASection
        title="Build the case with our team."
        description="We will work through the production behind your firm’s deliverables and the execution capacity a specialist workforce makes reachable."
      />
      <Footer />
    </div>
  );
};

export default ROIPage;
