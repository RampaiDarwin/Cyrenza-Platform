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

const ContextFabric = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />

      {/* Hero */}
      <div className="flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              Context before<br />
              <span className="text-gray-400">computation.</span>
            </h1>
            <p className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black" style={serif}>
              The reason most AI work disappoints professionals is not the model. It is the missing context. A general tool does not know your firm, your prior work, your house standards or the way your industry frames a problem. The Cyrenza Context Fabric exists to close that gap before a single token is generated.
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
              How the Context<br />
              <span className="text-gray-400">Fabric works</span>
            </h2>
          </div>

          <div>
            <StackedCard title="What it is" highlight="Context assembled before the first token.">
              <p>
                The Context Fabric is the layer that runs upstream of the model. When work is assigned, it fetches the relevant material from across your firm, merges it, removes what is sensitive or irrelevant, orders it by relevance, and assembles a complete brief. The Knowledge Worker receives that brief and begins the task already informed.
              </p>
              <p>
                This is not a memory feature inside a model. It is a context assembly system that operates before the model is ever called, which is what makes its results consistent and auditable.
              </p>
            </StackedCard>

            <StackedCard title="How a task moves through it" highlight="Fetch. Merge. Sanitise. Order. Assemble.">
              <p>
                A task is fetched into context from your connected sources and your Knowledge Library. The material is merged into one working picture. Anything outside the Worker&rsquo;s permissions or irrelevant to the task is removed. What remains is ordered so the most decision-relevant context sits closest to the work. The assembled brief is handed to the specialist, which executes and returns a finished deliverable with its reasoning attached.
              </p>
            </StackedCard>

            <StackedCard title="Why it matters to your firm" highlight="Work that comes back the way your firm would send it.">
              <p>
                A specialist briefed this way does not ask your team to explain how a TAM analysis is structured, what a privilege log is, or how a coverage trigger works. The conventions of your industry and the standards of your firm are already in the brief. Your team assigns the work in its own professional shorthand, and the work comes back in the form your firm would actually send.
              </p>
            </StackedCard>
          </div>
        </div>
      </section>

      <CTASection
        title="This is the difference you can see in a demo."
        description="A Cyrenza demo runs on data shaped like yours, in your industry, so you watch a specialist do the work your team actually does."
      />
      <Footer />
    </div>
  );
};

export default ContextFabric;
