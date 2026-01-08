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

const FinancePage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      {/* Hero Section */}
      <div className="px-4 py-40 pb-56">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <p className="text-xs font-normal tracking-tighter text-gray-400 uppercase mb-3">
              Finance
            </p>
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              AI Knowledge Workers<br />
              <span className="text-gray-400">for financial workflows</span>
            </h1>
            <p 
              className="mt-8 text-2xl md:text-3xl font-normal tracking-tighter leading-snug max-w-2xl"
              style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#059669' }}
            >
              Built for structured reasoning, consistency, auditability, and clear separation between analysis and final decisions.
            </p>
          </div>
        </div>
      </div>

      {/* Financial Workflows Supported Section */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-[85rem] mx-auto px-4">
          <div className="mb-12">
            <p className="text-xs font-normal tracking-tighter text-gray-400 uppercase mb-3">
              Workflows
            </p>
            <h2 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              Financial Workflows<br />
              <span className="text-gray-400">Supported</span>
            </h2>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500 max-w-3xl">
              Financial work involves recurring cycles of data review, analysis, validation, and reporting. Knowledge Workers assist with structured analysis and documentation while preserving financial controls.
            </p>
          </div>

          {/* Unified Workflow Card */}
          <div className="bg-[#F5F5F5] p-8 md:p-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0">
              {[
                "Financial statement analysis",
                "Forecasting and scenario modeling",
                "Variance analysis and performance review",
                "Risk assessment and exposure analysis",
                "Investment research and evaluation",
                "Due diligence support",
                "Portfolio and reporting preparation",
                "Internal finance documentation"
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
            Knowledge Workers contribute without replacing approval processes, sign-off requirements, or fiduciary responsibility.
          </p>
        </div>
      </section>

      {/* Knowledge Workers in Finance Contexts Section */}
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
                <span className="text-gray-400">in Finance Contexts</span>
              </h2>
              <p className="mt-6 text-base font-normal tracking-tighter text-gray-500 max-w-xl">
                Organized around functional roles reflecting common financial activities. Each Knowledge Worker focuses on defined analytical or documentation tasks, allowing teams to distribute work across specialized roles.
              </p>
              <p 
                className="mt-8 text-xl font-normal tracking-tighter text-black leading-snug max-w-xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Supporting repeatability and clarity while aligning with established financial review processes.
              </p>
            </div>

            {/* Right - Image Card */}
            <div className="bg-white overflow-hidden">
              <img 
                src="/images/Finance.jpeg" 
                alt="Finance" 
                className="w-full h-full object-cover min-h-[400px] brightness-95 contrast-105"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Applied Use Across Finance Functions Section */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-[85rem] mx-auto px-4">
          <div className="mb-12">
            <p className="text-xs font-normal tracking-tighter text-gray-400 uppercase mb-3">
              Functions
            </p>
            <h2 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              Applied Use Across<br />
              <span className="text-gray-400">Finance Functions</span>
            </h2>
          </div>

          {/* Stacked Function Cards */}
          <div className="max-w-4xl">
            <StackedCard
              number="01"
              title="Analysis and Planning"
              description="Organize financial data, support scenario analysis, and prepare structured outputs for review. Outputs designed to inform planning and evaluation workflows."
              index={0}
              totalCards={4}
            />
            <StackedCard
              number="02"
              title="Investment and Due Diligence"
              description="Support information synthesis, document review, and comparative analysis across opportunities. Maintain consistency while managing complex information sets."
              index={1}
              totalCards={4}
            />
            <StackedCard
              number="03"
              title="Risk and Controls"
              description="Identify risk factors, prepare structured assessments, and support internal risk review processes. Outputs intended for review and escalation by finance or risk teams."
              index={2}
              totalCards={4}
            />
            <StackedCard
              number="04"
              title="Reporting and Governance"
              description="Prepare and review financial reports, internal documentation, and governance materials. Maintain consistency and traceability across reporting cycles."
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
              Financial workflows require strict controls, review mechanisms, and accountability. All Knowledge Worker outputs are reviewable, editable, and attributable with human-in-the-loop oversight.
            </p>
            <p 
              className="mt-8 text-2xl md:text-3xl font-normal tracking-tighter text-black leading-snug"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Teams define validation and approval processes, operating within environments governed by financial controls and regulatory expectations.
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
              <span className="text-gray-400">Financial Systems</span>
            </h2>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500">
              Integrates with existing financial systems, data sources, and document repositories through secure interfaces. Knowledge Workers access relevant information while organizations retain their existing infrastructure.
            </p>
            <p 
              className="mt-8 text-2xl md:text-3xl font-normal tracking-tighter text-black leading-snug"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              A supporting intelligence layer, not a replacement for core financial systems.
            </p>
          </div>
        </div>
      </section>

      <IndustryAgentsSection 
        industry="Finance" 
        title="Your Finance Operations Team"
        subtitle="10 Specialized AI Knowledge Workers"
      />

      <CTASection 
        title="Ready to supercharge your finance team?"
        description="Deploy AI Knowledge Workers to handle valuation modeling, FP&A reporting, credit analysis, treasury operations, and financial forecasting — so your team can focus on strategic decisions."
        industry="Finance"
      />

      <Footer />
    </div>
  );
};

export default FinancePage;
