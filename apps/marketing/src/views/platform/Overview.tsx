"use client";

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Link } from '@/lib/navigation';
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

const surfaces = [
  { label: 'Sessions', href: '/platform/sessions', desc: 'Where the work happens — the shared and personal workspaces your team assigns work in and reviews it.' },
  { label: 'The Knowledge Library', href: '/platform/vault', desc: 'Where your firm’s knowledge lives, organised into five connected pillars so nothing your team produces is ever lost or repeated.' },
  { label: 'Integrations', href: '/platform/integrations', desc: 'Connects Cyrenza to the tools your team already runs, so Workers operate inside your environment.' },
  { label: 'Model Support', href: '/platform/models', desc: 'Routes every task to the right frontier model for the job, balancing quality and cost without anyone managing it.' },
];

const pillars = [
  { label: 'Vault', href: '/platform/vault', desc: 'Secure storage for your firm’s documents and data, the raw material every Worker draws from.' },
  { label: 'Sources', href: '/platform/sources', desc: 'The transparency layer. Every claim in every deliverable traces back to the source it came from.' },
  { label: 'Artifacts', href: '/platform/artifacts', desc: 'The finished outputs of your Workers, versioned and organised so completed work becomes an asset.' },
  { label: 'Encyclopedia', href: '/platform/encyclopedia', desc: 'The organisational knowledge the platform learns over time, the conventions and standards specific to your firm.' },
  { label: 'Memory', href: '/platform/memory', desc: 'The continuity layer that lets a Worker pick up where the last session left off.' },
];

function LinkList({ items }: { items: { label: string; href: string; desc: string }[] }) {
  return (
    <div className="max-w-3xl mt-8 border-t border-gray-200">
      {items.map((item) => (
        <Link key={item.label} to={item.href} className="group flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-8 border-b border-gray-200 py-5">
          <span className="text-lg font-medium tracking-[-0.07em] text-black sm:w-64 shrink-0 group-hover:text-gray-600 transition-colors" style={serif}>
            {item.label}
          </span>
          <span className="text-lg font-normal tracking-[-0.07em] text-gray-500 leading-relaxed">{item.desc}</span>
        </Link>
      ))}
    </div>
  );
}

const PlatformOverview = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />

      {/* Hero */}
      <div className="flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              A platform that knows<br />
              <span className="text-gray-400">your firm before it starts.</span>
            </h1>
            <p className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black" style={serif}>
              Most AI tools begin every task from a blank slate. Cyrenza begins every task already briefed. The platform is built around one idea, that a specialist is only as good as the context it carries into the work.
            </p>
          </div>
          <div className="border-t border-gray-100 mt-10" />
        </div>
      </div>

      <section className="w-full py-24 bg-white">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              How the platform<br />
              <span className="text-gray-400">is built</span>
            </h2>
          </div>

          <div>
            <StackedCard title="Cyrenza never starts from zero" highlight="Every Worker executes against a brief, not a guess.">
              <p>
                Before a Knowledge Worker activates, the Cyrenza Context Fabric assembles a complete picture of the work in front of it. It draws from your documents, your past deliverables, your sources of truth, your terminology and your standards, and it orders that picture so the most relevant context arrives first. The Worker then executes against a brief, not a guess.
              </p>
              <p>
                <Link to="/platform/context-fabric" className="text-black underline hover:no-underline">Explore the Context Fabric →</Link>
              </p>
            </StackedCard>

            <StackedCard title="The four surfaces of the platform" highlight="Four surfaces, one place the work gets done.">
              <LinkList items={surfaces} />
            </StackedCard>

            <StackedCard title="The Knowledge Library, five pillars" highlight="Every task makes the next one better.">
              <p className="max-w-2xl text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                The Knowledge Library is the part of the platform that makes Cyrenza compound. Every task makes the next one better.
              </p>
              <LinkList items={pillars} />
            </StackedCard>
          </div>
        </div>
      </section>

      <CTASection
        title="See the platform on your own workflows."
        description="A Cyrenza demo runs on data shaped like yours, not a generic feature tour."
      />
      <Footer />
    </div>
  );
};

export default PlatformOverview;
