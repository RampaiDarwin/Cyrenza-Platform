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

const IntegrationsPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />

      {/* Hero */}
      <div className="flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              Inside the stack<br />
              <span className="text-gray-400">you already run.</span>
            </h1>
            <p className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black" style={serif}>
              Cyrenza does not ask your team to move. Bring deals from anywhere — email, drive, or your existing systems — and the specialists work inside the tools your firm already uses every day.
            </p>
          </div>
          <div className="border-t border-gray-100 mt-10" />
        </div>
      </div>

      <section className="w-full py-24 bg-white">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              What you<br />
              <span className="text-gray-400">can connect</span>
            </h2>
          </div>

          <div>
            <StackedCard title="What connects" highlight="Workers operate inside the tools you already run.">
              <p>
                For collaboration, Cyrenza works with Google Workspace — Gmail, Docs, Sheets, Slides, Drive and Calendar — and with Microsoft 365, including Outlook, OneDrive and Teams. For team communication it works with Slack. And through the MCP bridge, it connects to any MCP-compatible system your firm already runs.
              </p>
            </StackedCard>

            <StackedCard title="Why it is built this way" highlight="The tool disappears into the stack you trust.">
              <p>
                Adoption fails when a tool demands a new environment and new habits. Cyrenza is designed to disappear into the stack your team already trusts, so the only thing that changes is how much production work gets done.
              </p>
            </StackedCard>
          </div>
        </div>
      </section>

      <CTASection
        title="See Cyrenza inside your stack."
        description="A Cyrenza demo runs inside the tools your team already uses, on data shaped like yours."
      />
      <Footer />
    </div>
  );
};

export default IntegrationsPage;
