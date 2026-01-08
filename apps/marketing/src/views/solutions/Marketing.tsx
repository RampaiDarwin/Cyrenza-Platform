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

const MarketingPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      {/* Hero Section */}
      <div className="px-4 py-40 pb-56">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <p className="text-xs font-normal tracking-tighter text-gray-400 uppercase mb-3">
              Marketing
            </p>
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              AI Knowledge Workers<br />
              <span className="text-gray-400">for marketing workflows</span>
            </h1>
            <p 
              className="mt-8 text-2xl md:text-3xl font-normal tracking-tighter leading-snug max-w-2xl"
              style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#db2777' }}
            >
              Built for structured analysis, consistent documentation, and cross-functional coordination.
            </p>
          </div>
        </div>
      </div>

      {/* Marketing Workflows Supported Section */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-[85rem] mx-auto px-4">
          <div className="mb-12">
            <p className="text-xs font-normal tracking-tighter text-gray-400 uppercase mb-3">
              Workflows
            </p>
            <h2 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              Marketing Workflows<br />
              <span className="text-gray-400">Supported</span>
            </h2>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500 max-w-3xl">
              Marketing combines analysis, planning, and reporting across multiple channels and stakeholders. Knowledge Workers assist with organization, synthesis, and structured reasoning.
            </p>
          </div>

          {/* Unified Workflow Card */}
          <div className="bg-[#F5F5F5] p-8 md:p-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0">
              {[
                "Market and audience research",
                "Competitive and positioning analysis",
                "Campaign planning and structure",
                "Content and messaging documentation",
                "Performance reporting and review",
                "Cross-channel coordination",
                "Internal marketing briefs",
                "Go-to-market preparation"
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
            Knowledge Workers assist without replacing strategic ownership or final decision-making.
          </p>
        </div>
      </section>

      {/* Knowledge Workers in Marketing Contexts Section */}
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
                <span className="text-gray-400">in Marketing Contexts</span>
              </h2>
              <p className="mt-6 text-base font-normal tracking-tighter text-gray-500 max-w-xl">
                Structured around functional roles reflecting how marketing teams plan, evaluate, and communicate work across campaigns and initiatives.
              </p>
              <p 
                className="mt-8 text-xl font-normal tracking-tighter text-black leading-snug max-w-xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Supporting clarity and consistency while preserving creative and strategic control.
              </p>
            </div>

            {/* Right - Image Card */}
            <div className="bg-white overflow-hidden">
              <img 
                src="/images/Marketing.jpeg" 
                alt="Marketing" 
                className="w-full h-full object-cover min-h-[400px] brightness-95 contrast-105"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Applied Use Across Marketing Functions Section */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-[85rem] mx-auto px-4">
          <div className="mb-12">
            <p className="text-xs font-normal tracking-tighter text-gray-400 uppercase mb-3">
              Functions
            </p>
            <h2 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              Applied Use Across<br />
              <span className="text-gray-400">Marketing Functions</span>
            </h2>
          </div>

          {/* Stacked Function Cards */}
          <div className="max-w-4xl">
            <StackedCard
              number="01"
              title="Market Research and Planning"
              description="Organize market data, synthesize research, and support planning workflows. Outputs structured to inform strategic and commercial discussions."
              index={0}
              totalCards={4}
            />
            <StackedCard
              number="02"
              title="Campaign and Messaging"
              description="Support documentation, structure, and consistency across messaging, briefs, and internal materials during campaign planning."
              index={1}
              totalCards={4}
            />
            <StackedCard
              number="03"
              title="Performance Review and Reporting"
              description="Prepare structured reports and summaries to evaluate performance across channels and initiatives."
              index={2}
              totalCards={4}
            />
            <StackedCard
              number="04"
              title="Cross-Functional Alignment"
              description="Coordinate information between marketing, sales, finance, and leadership. Support alignment across go-to-market activities."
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
              Marketing workflows require coordination across teams and approval layers. All Knowledge Worker outputs are reviewable, editable, and attributable with human-in-the-loop oversight.
            </p>
            <p 
              className="mt-8 text-2xl md:text-3xl font-normal tracking-tighter text-black leading-snug"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Teams retain control over messaging, strategy, and approvals at all times.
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
              <span className="text-gray-400">Marketing Systems</span>
            </h2>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500">
              Integrates with existing marketing platforms, data sources, and document repositories through secure interfaces. Knowledge Workers operate within established environments without parallel tooling.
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
        industry="Marketing" 
        title="Your Marketing Team"
        subtitle="10 Specialized AI Knowledge Workers"
      />

      <CTASection 
        title="Ready to amplify your marketing impact?"
        description="Deploy AI Knowledge Workers to handle brand strategy, content analysis, campaign optimization, performance reporting, and customer journey insights — so your team can focus on creative strategy."
        industry="Marketing"
      />

      <Footer />
    </div>
  );
};

export default MarketingPage;
