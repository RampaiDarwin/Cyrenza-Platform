"use client";

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { IndustryAgentsSection } from '@/components/solutions/IndustryAgentsSection';
import { CTASection } from '@/components/landing/CTASection';

// Stacked card component - horizontal stacking right to left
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
    offset: ["start end", "start start"]
  });

  const scale = useTransform(scrollYProgress, [0, 1], [0.95, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.5, 1, 1]);
  const x = useTransform(scrollYProgress, [0, 1], [100, 0]);

  return (
    <div 
      ref={cardRef}
      className="sticky top-24"
      style={{ 
        zIndex: index + 1,
        marginRight: `${(totalCards - index - 1) * 24}px`,
        paddingBottom: `${(totalCards - index - 1) * 8}px`
      }}
    >
      <motion.div
        style={{ scale, opacity, x }}
        className="bg-[#F5F5F5] p-8 md:p-10 min-h-[280px] flex flex-col justify-between shadow-sm"
      >
        <div>
          <span className="text-xs font-normal tracking-tighter text-gray-400">{number}</span>
          <h3 
            className="mt-4 text-2xl md:text-3xl font-normal tracking-tighter text-black leading-tight"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            {title}
          </h3>
          <p className="mt-4 text-base font-normal tracking-tighter text-gray-500">
            {description}
          </p>
        </div>
      </motion.div>
    </div>
  );
};

const InsurancePage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      {/* Hero Section */}
      <div className="px-4 py-40 pb-56">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <p className="text-xs font-normal tracking-tighter text-gray-400 uppercase mb-3">
              Insurance
            </p>
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              AI Knowledge Workers<br />
              <span className="text-gray-400">for insurance workflows</span>
            </h1>
            <p 
              className="mt-8 text-2xl md:text-3xl font-normal tracking-tighter leading-snug max-w-2xl"
              style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#0891b2' }}
            >
              Supporting regulated operations while preserving human oversight, auditability, and accountability.
            </p>
          </div>
        </div>
      </div>

      {/* Insurance Workflows Supported Section */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-[85rem] mx-auto px-4">
          <div className="mb-12">
            <p className="text-xs font-normal tracking-tighter text-gray-400 uppercase mb-3">
              Workflows
            </p>
            <h2 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              Insurance Workflows<br />
              <span className="text-gray-400">Supported</span>
            </h2>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500 max-w-3xl">
              Complex workflows combining documentation, evaluation, validation, and decision-making. Knowledge Workers assist with consistency, scale, and structured reasoning.
            </p>
          </div>

          {/* Unified Workflow Card */}
          <div className="bg-[#F5F5F5] p-8 md:p-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0">
              {[
                "Claims intake and document review",
                "Policy analysis and coverage evaluation",
                "Underwriting support and risk assessment",
                "Fraud review and anomaly screening",
                "Regulatory and compliance documentation",
                "Internal reporting and portfolio analysis",
                "Case review and escalation support",
                "Audit preparation and consistency checks"
              ].map((workflow, index, arr) => (
                <div 
                  key={index}
                  className={`py-4 px-6 ${index < arr.length - 4 ? 'border-b border-gray-300 lg:border-b-0' : ''} ${index % 4 !== 3 ? 'lg:border-r lg:border-gray-300' : ''} ${index < 4 ? 'lg:border-b lg:border-gray-300' : ''}`}
                >
                  <p className="text-base font-normal tracking-tighter text-black leading-snug">
                    {workflow}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <p 
            className="mt-12 text-xl font-normal tracking-tighter text-gray-500 max-w-2xl"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Knowledge Workers assist without replacing ownership, approvals, or final decision authority.
          </p>
        </div>
      </section>

      {/* Knowledge Workers in Insurance Contexts Section */}
      <section className="w-full py-24 bg-[#F5F5F5]">
        <div className="max-w-[85rem] mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            {/* Left - Text Content */}
            <div>
              <p className="text-xs font-normal tracking-tighter text-gray-400 uppercase mb-3">
                Functional Roles
              </p>
              <h2 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
                Knowledge Workers<br />
                <span className="text-gray-400">in Insurance Contexts</span>
              </h2>
              <p className="mt-6 text-base font-normal tracking-tighter text-gray-500 max-w-xl">
                Structured around core insurance activities with defined scopes, allowing insurers to distribute analysis and review across specialized roles.
              </p>
              <p 
                className="mt-8 text-xl font-normal tracking-tighter text-black leading-snug max-w-xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Supporting accuracy and repeatability while aligning with established insurance processes.
              </p>
            </div>

            {/* Right - Image Card */}
            <div className="bg-white overflow-hidden">
              <img 
                src="/images/Insurance.jpeg" 
                alt="Insurance" 
                className="w-full h-full object-cover min-h-[400px] brightness-95 contrast-105"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Applied Use Across Insurance Functions Section */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-[85rem] mx-auto px-4">
          <div className="mb-12">
            <p className="text-xs font-normal tracking-tighter text-gray-400 uppercase mb-3">
              Functions
            </p>
            <h2 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              Applied Use Across<br />
              <span className="text-gray-400">Insurance Functions</span>
            </h2>
          </div>

          {/* Stacked Function Cards */}
          <div className="max-w-4xl">
            <StackedCard
              number="01"
              title="Claims Operations"
              description="Review claims documentation, extract relevant information, structure summaries, and support evaluation workflows. Outputs designed for review by claims professionals."
              index={0}
              totalCards={4}
            />
            <StackedCard
              number="02"
              title="Underwriting and Risk"
              description="Support information synthesis, comparison of risk factors, and structured analysis. Help underwriting teams evaluate cases with greater consistency."
              index={1}
              totalCards={4}
            />
            <StackedCard
              number="03"
              title="Fraud Review"
              description="Identify patterns, anomalies, or inconsistencies across documentation and data sources. Highlight areas requiring deeper investigation."
              index={2}
              totalCards={4}
            />
            <StackedCard
              number="04"
              title="Compliance and Reporting"
              description="Prepare and review regulatory documentation, internal reports, and audit materials. Maintain consistency and traceability across compliance workflows."
              index={3}
              totalCards={4}
            />
          </div>
        </div>
      </section>

      {/* Governance and Oversight Section */}
      <section className="w-full py-24 bg-[#F5F5F5]">
        <div className="max-w-[85rem] mx-auto px-4">
          <div className="max-w-3xl">
            <p className="text-xs font-normal tracking-tighter text-gray-400 uppercase mb-3">
              Governance
            </p>
            <h2 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              Governance<br />
              <span className="text-gray-400">and Oversight</span>
            </h2>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500">
              Insurance workflows require clear accountability and traceability. All Knowledge Worker outputs are reviewable and attributable, with human-in-the-loop oversight throughout.
            </p>
            <p 
              className="mt-8 text-2xl md:text-3xl font-normal tracking-tighter text-black leading-snug"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Designed for sensitive and regulated environments without compromising governance requirements.
            </p>
          </div>
        </div>
      </section>

      {/* Integration Section */}
      <section className="w-full py-24 bg-white border-b border-gray-200">
        <div className="max-w-[85rem] mx-auto px-4">
          <div className="max-w-3xl">
            <p className="text-xs font-normal tracking-tighter text-gray-400 uppercase mb-3">
              Integration
            </p>
            <h2 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              Integration With<br />
              <span className="text-gray-400">Insurance Systems</span>
            </h2>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500">
              Integrates with existing insurance systems, document repositories, and data sources through secure interfaces. Reduces manual handling and duplication of information.
            </p>
            <p 
              className="mt-8 text-2xl md:text-3xl font-normal tracking-tighter text-black leading-snug"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Complements existing systems rather than replacing them.
            </p>
          </div>
        </div>
      </section>

      <IndustryAgentsSection 
        industry="Insurance" 
        title="Your Insurance Operations Team"
        subtitle="10 Specialized AI Knowledge Workers"
      />

      <CTASection 
        title="Ready to modernize your insurance operations?"
        description="Deploy AI Knowledge Workers to handle claims processing, underwriting research, policy review, fraud detection, and actuarial modeling — so your team can focus on policyholders."
        industry="Insurance"
      />

      <Footer />
    </div>
  );
};

export default InsurancePage;
