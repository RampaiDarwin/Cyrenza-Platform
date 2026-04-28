"use client";

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { IndustryAgentsSection } from '@/components/solutions/IndustryAgentsSection';
import { CTASection } from '@/components/landing/CTASection';

// Stacked card component
interface StackedCardProps {
  number: string;
  title: string;
  description: string;
  index: number;
  totalCards: number;
}

const StackedCard = ({ number, title, description, index, totalCards }: StackedCardProps) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"]
  });

  const scale = useTransform(scrollYProgress, [0, 0.3, 0.5, 0.7, 1], [0.92, 1, 1, 1, 0.92]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.5, 0.8, 1], [0.4, 1, 1, 1, 0.4]);
  const y = useTransform(scrollYProgress, [0, 0.3, 0.5, 0.7, 1], [40, 0, 0, 0, -40]);

  return (
    <motion.div 
      ref={cardRef}
      style={{ opacity, scale, y }}
      className="w-full py-4"
    >
      <div className="min-h-[24rem] md:min-h-[28rem] bg-[#F5F5F5] p-6 md:p-8 lg:p-12 flex flex-col justify-between">
        <div>
          <h3 
            className="mt-4 text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            {title}
          </h3>
          <p className="mt-4 text-lg font-normal tracking-[-0.07em] text-gray-500 max-w-3xl leading-relaxed">
            {description}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

const ConsultingPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      {/* Hero Section */}
      <div className="px-4 md:px-6 min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                AI that builds the issue tree,<br />
                <span className="text-gray-400">not just the slide deck</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#8b5cf6' }}
              >
                10 Knowledge Workers engineered for management consulting — from TAM/SAM/SOM triangulation to competitive battlecards and transformation roadmaps. They think in MECE structures because that&apos;s how they were designed to reason.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* What These Agents Actually Do */}
      <section id="workflows" className="w-full py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              What These Agents<br />
              <span className="text-gray-400">Actually Do</span>
            </h2>
          </div>

          <div>
            <StackedCard
              number="01"
              title="Market Research & Sizing"
              description="TAM/SAM/SOM triangulation using top-down and bottom-up approaches, validated to within 15% of actuals. Market segmentation across multiple dimensions with base/bull/bear scenario modeling using PESTEL and Porter's Five Forces."
              index={0}
              totalCards={5}
            />
            <StackedCard
              number="02"
              title="Competitive Intelligence & Strategy"
              description="360° competitor profiles covering product, pricing, go-to-market, and financial performance. Win/loss analysis targeting +5–10% improvement in win rates. Competitive battlecards with objection handling and positioning gaps."
              index={1}
              totalCards={5}
            />
            <StackedCard
              number="03"
              title="Strategy & Transformation Roadmaps"
              description="Where-to-Play / How-to-Win framework for strategic choice cascades. Transformation roadmaps with workstream definitions, milestone sequencing, and risk registers. Operating model design with RACI-based implementation planning."
              index={2}
              totalCards={5}
            />
            <StackedCard
              number="04"
              title="Benchmark & Performance Analysis"
              description="Peer group construction with explicit inclusion/exclusion rationale and value-at-stake gap quantification. Multi-dimensional benchmarking across financial, operational, and customer metrics with statistical rigor."
              index={3}
              totalCards={5}
            />
            <StackedCard
              number="05"
              title="Client Proposals & Engagement Scoping"
              description="Engagement scoping across five pricing models with clear scope and assumption documentation. Proposal narratives with executive summaries, methodology, timelines, and commercial terms. RFP response coordination targeting >40% win rates."
              index={4}
              totalCards={5}
            />
          </div>
        </div>
      </section>

      {/* How the Consulting Agents Are Built Differently */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              How the Consulting Agents<br />
              <span className="text-gray-400">Are Built Differently</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
            {/* Research-Grade Retrieval */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Research-Grade<br />
                <span className="text-gray-400">Retrieval</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                The consulting RAG profile is tuned for depth over speed. Chunk overlap at 75 tokens catches context spanning paragraph breaks. Reranker selects top-20 candidates before final scoring. Recency weighting at 0.25 ensures recent market data surfaces above stale research — critical when sizing markets that shift quarterly. Source prioritization follows the consulting hierarchy: primary research first, then official filings, then credible secondary.
              </p>
            </div>
            {/* Consulting Frameworks */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Consulting Frameworks<br />
                <span className="text-gray-400">as Reasoning Structures</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                The taxonomy encodes MECE decomposition, McKinsey 7-S, BCG Growth-Share Matrix, Ansoff Matrix, Business Model Canvas, and SWOT/PESTEL as actual reasoning structures. When an agent builds a market analysis, it decomposes through issue trees. When it evaluates strategy, it cascades through Where-to-Play / How-to-Win. NAICS-5416 classification ensures segmentation matches how consulting firms actually categorize professional services.
              </p>
            </div>
            {/* Guardrails */}
            <div>
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Guardrails Built<br />
                <span className="text-gray-400">for Advisory</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Client confidential content from one engagement cannot appear in another engagement&apos;s context — ever. The agents cannot provide antitrust advice, implement operational changes, or access financial systems directly. Audit retention is 730 days. Competitive intelligence cannot use non-public information obtained through improper channels. If confidence drops below threshold, the agent flags uncertainty explicitly rather than presenting weak analysis as strong.
              </p>
            </div>
          </div>
        </div>
      </section>


      <IndustryAgentsSection 
        industry="Consulting" 
        title="Your Consulting Team"
        subtitle="10 Specialized Knowledge Workers"
      />

      <CTASection 
        title="Consulting intelligence that thinks in frameworks"
        description="From MECE issue trees to TAM/SAM/SOM triangulation, Cyrenza's consulting agents structure analysis the way top-tier firms do — with the frameworks, rigor, and source discipline your clients expect."
        industry="Consulting"
        seamlessTop
      />

      <Footer />
    </div>
  );
};

export default ConsultingPage;
