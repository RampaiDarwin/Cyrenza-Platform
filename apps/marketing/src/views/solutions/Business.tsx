"use client";

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { IndustryAgentsSection } from '@/components/solutions/IndustryAgentsSection';
import { CTASection } from '@/components/landing/CTASection';

// Stacked card component for business functions - horizontal stacking right to left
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

const BusinessPage = () => {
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
                <span className="text-gray-400">for Core Business Workflows</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#f59e0b' }}
              >
                From strategic planning and operational reviews to executive reporting and cross-team alignment — AI that keeps your business moving.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Applied Use Across Business Functions Section */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              Applied Use Across<br />
              <span className="text-gray-400">Business Functions</span>
            </h2>
          </div>

          {/* Stacked Function Cards */}
          <div>
            <StackedCard
              number="01"
              title="Operations and Management"
              description="Knowledge Workers assist with organizing information, preparing structured analysis and supporting internal reviews. Outputs are designed to inform operational planning and management discussions."
              index={0}
              totalCards={4}
            />
            <StackedCard
              number="02"
              title="Planning and Coordination"
              description="During planning cycles, Knowledge Workers support synthesis of inputs from multiple teams, helping organizations maintain alignment and clarity across initiatives."
              index={1}
              totalCards={4}
            />
            <StackedCard
              number="03"
              title="Internal Reporting and Communication"
              description="Cyrenza supports the preparation of internal reports, summaries and documentation used by leadership and management teams, helping maintain consistency and traceability."
              index={2}
              totalCards={4}
            />
            <StackedCard
              number="04"
              title="Organizational Review"
              description="Knowledge Workers assist with reviewing processes, documentation and internal materials to support organizational improvement and internal decision-making."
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
            {/* Governance */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-16">
              <h2 className="w-fit text-3xl md:text-4xl font-normal tracking-[-0.07em] text-black leading-tight">
                Governance<br />
                <span className="text-gray-400">and Oversight</span>
              </h2>
              <p 
                className="mt-6 w-fit text-xl md:text-2xl font-normal tracking-[-0.07em] text-black leading-snug"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Human oversight where it matters. AI assistance where it helps.
              </p>
            </div>
            {/* Integration */}
            <div>
              <h2 className="w-fit text-3xl md:text-4xl font-normal tracking-[-0.07em] text-black leading-tight">
                Integration With<br />
                <span className="text-gray-400">Business Systems</span>
              </h2>
              <p 
                className="mt-6 w-fit text-xl md:text-2xl font-normal tracking-[-0.07em] text-black leading-snug"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                The platform complements existing business tooling rather than replacing it.
              </p>
            </div>
          </div>
        </div>
      </section>

      <IndustryAgentsSection 
        industry="Business" 
        title="Your Business Operations Team"
        subtitle="10 Specialized AI Knowledge Workers"
      />

      <CTASection 
        title="Ready to transform your business operations?"
        description="Deploy AI Knowledge Workers to handle business intelligence, operations analysis, compliance, vendor management, and strategic planning — so your team can focus on driving growth."
        industry="Business"
        seamlessTop
      />

      <Footer />
    </div>
  );
};

export default BusinessPage;
