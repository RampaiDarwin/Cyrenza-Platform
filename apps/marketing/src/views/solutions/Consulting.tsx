"use client";

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { IndustryAgentsSection } from '@/components/solutions/IndustryAgentsSection';
import { CTASection } from '@/components/landing/CTASection';

// Stacked card component for engagement phases - horizontal stacking right to left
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
          <p className="mt-4 text-base font-normal tracking-[-0.07em] text-gray-500 max-w-3xl leading-relaxed">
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
                AI Knowledge Workers<br />
                <span className="text-gray-400">for Consulting Workflows</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#8b5cf6' }}
              >
                From discovery and research synthesis to strategy development and client deliverables — AI that accelerates every phase of the engagement.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Applied Use Across Engagement Phases Section */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              Applied Use Across<br />
              <span className="text-gray-400">Engagement Phases</span>
            </h2>
          </div>

          {/* Stacked Engagement Phase Cards */}
          <div>
            <StackedCard
              number="01"
              title="Discovery and Research"
              description="Gather, organize, and synthesize large volumes of information from multiple sources. Structured outputs support hypothesis development and early analysis."
              index={0}
              totalCards={4}
            />
            <StackedCard
              number="02"
              title="Analysis and Strategy"
              description="Support comparative evaluation, scenario exploration, and structured reasoning. Explore multiple strategic paths while maintaining clarity and traceability."
              index={1}
              totalCards={4}
            />
            <StackedCard
              number="03"
              title="Documentation and Delivery"
              description="Produce structured reports, presentations, and internal documents. Assist with drafting, consistency checks, and synthesis while preserving review practices."
              index={2}
              totalCards={4}
            />
            <StackedCard
              number="04"
              title="Review and Quality Control"
              description="Verify assumptions, check consistency across documents, and support internal review processes before client delivery."
              index={3}
              totalCards={4}
            />
          </div>
        </div>
      </section>

      {/* Governance & Integration Section - Combined */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
            {/* Collaboration */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-16">
              <h2 className="w-fit text-3xl md:text-4xl font-normal tracking-[-0.07em] text-black leading-tight">
                Collaboration<br />
                <span className="text-gray-400">and Oversight</span>
              </h2>
              <p 
                className="mt-6 w-fit text-xl md:text-2xl font-normal tracking-[-0.07em] text-black leading-snug"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Judgment, context, and accountability remain with the consulting team at all times.
              </p>
            </div>
            {/* Integration */}
            <div>
              <h2 className="w-fit text-3xl md:text-4xl font-normal tracking-[-0.07em] text-black leading-tight">
                Integration With<br />
                <span className="text-gray-400">Consulting Environments</span>
              </h2>
              <p 
                className="mt-6 w-fit text-xl md:text-2xl font-normal tracking-[-0.07em] text-black leading-snug"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Complements existing methodologies and tooling rather than replacing them.
              </p>
            </div>
          </div>
        </div>
      </section>

      <IndustryAgentsSection 
        industry="Consulting" 
        title="Your Consulting Advisory Team"
        subtitle="10 Specialized AI Knowledge Workers"
      />

      <CTASection 
        title="Ready to accelerate your consulting practice?"
        description="Deploy AI Knowledge Workers to handle market research, competitor analysis, strategy development, and client deliverables — so your consultants can focus on high-value advisory work."
        industry="Consulting"
        seamlessTop
      />

      <Footer />
    </div>
  );
};

export default ConsultingPage;
